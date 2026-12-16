if(document.documentElement.lang==='en'){
  const link=document.querySelector('a[href="/packages"]')
  if(link)link.href='/packages-en'
  document.querySelectorAll('a[data-legal]').forEach((a)=>{a.href='/'+a.dataset.legal+'-en'})
}
