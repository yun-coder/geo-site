const plans = { landing: '299.00', business: '999.00' }
const json = (data, status = 200, headers = {}) =>
  Response.json(data, {status, headers: {'Cache-Control':'no-store', ...headers}})

export async function onRequest({request, env}) {
  const url = new URL(request.url)
  const sandbox = env.PAYPAL_MODE === 'sandbox'
  const ready = !!(env.PAYPAL_CLIENT_ID && env.PAYPAL_CLIENT_SECRET &&
    (sandbox ? url.hostname !== 'geosuite.site' : url.origin === 'https://geosuite.site' && !env.PAYPAL_MODE))
  if (request.method === 'GET') return json({plans, ready, sandbox})
  if (!ready) return json({error:'offline'},503)
  const hook = url.search === '?webhook'
  if (request.method !== 'POST' || (!hook && request.headers.get('origin') !== url.origin)
    || !request.headers.get('content-type')?.startsWith('application/json')) return json({},403)
  const body = await request.json().catch(()=>null)
  if (!body) return json({},400)
  const id = body.id
  const create = body.action === 'create' && typeof body.plan === 'string' && Object.hasOwn(plans,body.plan)
  if (!hook && !create && !(body.action === 'capture' && /^[A-Z0-9]{10,32}$/.test(id)
    && request.headers.get('cookie')?.split(/; */).some(v=>v==='__Host-geo-order='+id || v==='__Host-geo-paid='+id))) return json({},400)
  const base = sandbox ? 'https://api-m.sandbox.paypal.com' : 'https://api-m.paypal.com'
  let stage='oauth'
  try {
    const auth = await fetch(base+'/v1/oauth2/token', {method:'POST',
      headers:{Authorization:'Basic '+btoa(env.PAYPAL_CLIENT_ID+':'+env.PAYPAL_CLIENT_SECRET),
        'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=client_credentials'})
    if (!auth.ok) return json({error:stage,status:auth.status},424)
    const {access_token} = await auth.json()
    async function api(path,data,key) {
      stage=hook?'verify':create?'order':'payment'
      const res = await fetch(base+path,{method:data?'POST':'GET',
        headers:{Authorization:'Bearer '+access_token,'Content-Type':'application/json',
          ...(key?{'PayPal-Request-Id':key}:{})},body:JSON.stringify(data)})
      if (!res.ok) {
        const detail=await res.json().catch(()=>({}))
        const code=detail.details?.[0]?.issue || detail.name
        throw Object.assign(new Error('upstream'),{status:res.status,
          code:/^[A-Z_]{3,80}$/.test(code)?code:'UNKNOWN'})
      }
      return res.json()
    }
    if (hook) {
      if (!env.PAYPAL_WEBHOOK_ID) return json({},503)
      const payload = {webhook_id:env.PAYPAL_WEBHOOK_ID,webhook_event:body}
      for (const field of ['auth_algo','cert_url','transmission_id','transmission_sig','transmission_time']) {
        payload[field]=request.headers.get('paypal-'+field.replaceAll('_','-'))
        if (!payload[field]) return json({},400)
      }
      const check=await api('/v1/notifications/verify-webhook-signature',payload)
      if(check.verification_status!=='SUCCESS') return json({},403)
      console.info('PayPal verified',body.event_type,body.id,body.resource?.id)
      return json({verified:true})
    }
    const path='/v2/checkout/orders'
    if (create) {
      const page=url.origin+'/pay'
      const previous=request.headers.get('cookie')?.match(/(?:^|; )__Host-geo-order=([A-Z0-9]{10,32})(?:;|$)/)?.[1]
      const old=previous ? await api(path+'/'+previous) : null
      if(old && ['COMPLETED','APPROVED'].includes(old.status))
        return json({url:page+'?approved=1&token='+previous})
      if(old && old.status!=='VOIDED' && old.purchase_units[0].custom_id!==body.plan && body.change!==true)
        return json({conflict:true},409)
      const order=old && old.status!=='VOIDED' && old.purchase_units[0].custom_id===body.plan ? old :
        await api(path,{intent:'CAPTURE',purchase_units:[{
        custom_id:body.plan,description:body.plan==='landing'?'Single-page website':'Corporate website',
        amount:{currency_code:'USD',value:plans[body.plan]}}],
        payment_source:{paypal:{experience_context:{shipping_preference:'NO_SHIPPING',
          user_action:'PAY_NOW',return_url:page+'?approved=1',cancel_url:page+'?cancel=1'}}}
      },crypto.randomUUID())
      const link=new URL(order.links.find(l=>['payer-action','approve'].includes(l.rel)).href)
      if(link.protocol!=='https:' || !link.hostname.endsWith('.paypal.com')) throw Error('redirect')
      return json({url:link.href,id:order.id},200,old===order?{}:{'Set-Cookie':'__Host-geo-order='+order.id+'; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=10800'})
    }
    const target=path+'/'+id
    let order=await api(target)
    const unit=order.purchase_units?.[0]
    const valid=a=>a?.currency_code==='USD' && a.value===plans[unit.custom_id]
    if(!unit || order.purchase_units.length!==1 || !Object.hasOwn(plans,unit.custom_id) || !valid(unit.amount))
      return json({},409)
    if(order.status==='APPROVED') order=await api(target+'/capture',{},'geo-'+id)
    const capture=order.purchase_units?.[0]?.payments?.captures?.[0]
    if(order.status!=='COMPLETED'||capture?.status!=='COMPLETED'||!valid(capture.amount))
      return json({pending:true},202)
    const headers=new Headers({'Cache-Control':'no-store'})
    if(request.headers.get('cookie').split(/; */).includes('__Host-geo-order='+id)){
      headers.append('Set-Cookie','__Host-geo-order=; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=0')
      headers.append('Set-Cookie','__Host-geo-paid='+id+'; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=10800')
    }
    return Response.json({receipt:capture.id,amount:capture.amount.value},{headers})
  } catch(e) {
    console.error('PayPal request failed', e.name)
    return json({error:stage,status:e.status,code:e.status?e.code:undefined},424)
  }
}
