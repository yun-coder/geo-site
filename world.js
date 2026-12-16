// Navigation, language and enquiry handling
const $ = (q) => document.querySelector(q),
  params = new URLSearchParams(location.search)
const en = !(params.get('lang') || localStorage.getItem('leon-lang') || navigator.language)
  .toLowerCase()
  .startsWith('zh')
const lang = en ? 'en' : 'zh'
const text = (zh, eng) => (en ? eng : zh)
if (en) {
  document.documentElement.lang = 'en'
  document.title = 'Leon’s World — Bilingual Web Design & Development'
  $('meta[name=description]').content =
    'Independent front-end engineer building bilingual websites for global brands. Explore interactive templates and request a quote.'
  document.querySelectorAll('[data-en]').forEach((el) => (el.innerHTML = el.dataset.en))
  $('input[name=contact]').placeholder = 'Your email or WhatsApp / WeChat (required)'
  $('textarea').placeholder = 'Product, target markets, budget and ideal launch date…'
}
$('#lang').textContent = en ? 'EN / 中' : '中 / EN'
$('#lang').onclick = () => {
  const url = new URL(location.href)
  const next = en ? 'zh' : 'en'
  localStorage.setItem('leon-lang', next)
  url.searchParams.set('lang', next)
  url.searchParams.delete('brief')
  url.hash = views[current].dataset.view
  location.assign(url)
}
document.querySelectorAll('.grid a').forEach((a) => (a.href += '&lang=' + lang))
const dialog = $('dialog'),
  form = $('form'),
  note = $('output'),
  submitBtn = $('#submit-brief')
document.querySelectorAll('[data-contact]').forEach((b) => (b.onclick = () => dialog.showModal()))
$('.close').onclick = () => dialog.close()
if (!('closedBy' in HTMLDialogElement.prototype)) {
  dialog.addEventListener('click', (e) => {
    if (e.target !== dialog) return
    const r = dialog.getBoundingClientRect()
    if (r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right) return
    dialog.close()
  })
}
if (/^[012]$/.test(params.get('brief'))) {
  $('select').selectedIndex = Number(params.get('brief')) + 1
  dialog.showModal()
} else if (params.get('brief') === 'landing') {
  $('select').selectedIndex = 4
  dialog.showModal()
} else if (params.get('brief') === 'business') {
  $('select').selectedIndex = 5
  dialog.showModal()
}
function briefText() {
  return (
    $('select').value +
    '\n' +
    text('联系方式：', 'Contact: ') +
    $('input[name=contact]').value.trim() +
    '\n' +
    $('textarea').value.trim()
  )
}
function openMailto() {
  location.href =
    'mailto:pandazhangnj@gmail.com?subject=' +
    encodeURIComponent(text('独立站咨询 — ', 'Website enquiry — ') + $('select').value) +
    '&body=' +
    encodeURIComponent(briefText())
}
form.onsubmit = async (e) => {
  e.preventDefault()
  if (!form.reportValidity()) return
  submitBtn.disabled = true
  note.textContent = text('正在提交…', 'Sending…')
  try {
    const res = await fetch('/api/inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        template: $('select').value,
        contact: $('input[name=contact]').value.trim(),
        brief: $('textarea').value.trim(),
        company: $('input[name=company]').value,
        lang,
      }),
    })
    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data.ok) throw new Error(data.error || 'failed')
    note.textContent = text(
      '已收到你的需求（编号 ' + data.id + '），通常 24 小时内回复。',
      'Brief received (' + data.id + '). I usually reply within 24 hours.',
    )
    $('textarea').value = ''
  } catch {
    openMailto()
    note.textContent = text(
      '在线提交暂不可用，已尝试打开邮件应用；也可点击“复制”手动发送。',
      'Direct submit unavailable — opened email app instead, or copy the brief.',
    )
  } finally {
    submitBtn.disabled = false
  }
}
$('#mailto').onclick = () => {
  if (!form.reportValidity()) return
  openMailto()
  note.textContent = text(
    '没有打开邮件应用？可点击“复制”后手动发送。',
    'No email app? Click Copy and send manually.',
  )
}
$('#copy').onclick = async () => {
  if (!form.reportValidity()) return
  try {
    await navigator.clipboard.writeText(briefText())
    note.textContent = text('已复制需求', 'Brief copied')
  } catch {
    $('textarea').select()
    note.textContent = text('请手动复制已选文字', 'Copy the selected text manually')
  }
}

const views = [...document.querySelectorAll('[data-view]')]
const chapters = [...document.querySelectorAll('section')]
const capture = params.has('screenshot')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const reduced = () => reduce.matches || params.has('reducedMotion')
const still = () => reduced() || capture
const compact = matchMedia('(max-width:800px),(max-aspect-ratio:4/5)')
const coastBg = $('.coast-bg'),
  coast = $('.coast'),
  room = $('.room'),
  branches = $('.branches')
const clamp = (n) => Math.min(1, Math.max(0, n))
function ease(n) {
  const t = clamp(n)
  return t * t * (3 - 2 * t)
}
const reach = () => Math.max(1, document.documentElement.scrollHeight - innerHeight)
let current = -1,
  dx = 0,
  dy = 0,
  raf = 0
function go(i, instant = false) {
  window.scrollTo({ top: (reach() * i) / 3, behavior: instant || still() ? 'instant' : 'smooth' })
}
views.forEach((b, i) => (b.onclick = () => go(i)))
document.querySelectorAll('a[href^="#"]').forEach(
  (a) =>
    (a.onclick = (e) => {
      e.preventDefault()
      go(views.findIndex((b) => '#' + b.dataset.view === a.hash))
    }),
)
$('#next').onclick = () => go((current + 1) % 4)
addEventListener('keydown', (e) => {
  if (dialog.open || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault()
    go(Math.max(0, Math.min(3, current + (e.key === 'ArrowRight' ? 1 : -1))))
  }
})
function switchChapter(i) {
  const animate = current >= 0 && !still()
  current = i
  chapters.forEach((s, j) => {
    s.inert = j !== i
    views[j].setAttribute('aria-pressed', String(i === j))
  })
  if (animate)
    chapters[i].animate(
      [
        { opacity: 0.4, filter: 'blur(4px)' },
        { opacity: 1, filter: 'none' },
      ],
      { duration: 320, easing: 'ease-out' },
    )
  $('.counter span').textContent = '0' + (i + 1)
  $('#next span').textContent =
    i === 3 ? text('回到海岸', 'Back to top') : text('向下探索', 'Scroll to explore')
  $('#next svg').style.rotate = i === 3 ? '180deg' : '0deg'
  if (!capture) history.replaceState(null, '', '#' + views[i].dataset.view)
}
// The same scroll position always restores the same camera and layer stack.
function paint() {
  raf = 0
  const p = clamp(scrollY / reach()),
    t = p * 3,
    i = Math.round(t)
  if (i !== current) switchChapter(i)
  const mobile = compact.matches,
    flat = reduced()
  const zoom = flat ? 0 : ease(t / 0.88)
  const door = flat ? Number(i > 0) : ease((t - 0.32) / 0.37)
  const gallery = ease(1 - Math.abs(t - 2) * 1.7)
  const sunset = ease(t - 2.25)
  const drift = flat ? 0 : Math.max(0, t - 1)
  const x = still() ? 0 : dx,
    y = still() ? 0 : dy
  const spare = Math.max(0, coast.offsetWidth - innerWidth)
  const pan = mobile ? -0.285 * spare : -0.11 * spare
  coastBg.style.visibility = door >= 1 ? 'hidden' : 'visible'
  coastBg.style.transform =
    'translate3d(' + (pan + x * 3) + 'px,' + y * 2.5 + 'px,0) scale(' + (1.02 + zoom * 0.28) + ')'
  coast.style.visibility = door >= 1 ? 'hidden' : 'visible'
  coast.style.transform =
    'translate3d(' + (pan + x * 12) + 'px,' + y * 7 + 'px,0) scale(' + (1.035 + zoom * 0.72) + ')'
  room.style.visibility = door === 0 ? 'hidden' : 'visible'
  room.style.opacity = door
  room.style.transform =
    'translate3d(' +
    (-spare * (mobile ? 0.36 + 0.06 * sunset : 0.05) + x * 9) +
    'px,' +
    y * 5 +
    'px,0) scale(' +
    (1.04 + (1 - door) * 0.14 + drift * 0.065) +
    ')'
  $('.night').style.opacity = sunset
  branches.style.visibility = door >= 1 && sunset === 0 ? 'hidden' : 'visible'
  branches.style.opacity = 1 - door + sunset * 0.75
  branches.style.transformOrigin = 'center'
  branches.style.transform =
    'translate3d(' + -x * 22 + 'px,' + -y * 14 + 'px,0) scale(' + (1.075 + (zoom - sunset) * 0.85) + ')'
  $('.shade').style.setProperty(
    '--dim',
    0.12 * door + 0.45 * gallery + 0.15 * sunset + (mobile ? 0.23 * door : 0),
  )
  const delta = t - i
  chapters[i].style.opacity = flat ? 1 : 1 - 0.22 * ease((Math.abs(delta) - 0.27) / 0.23)
  chapters[i].style.transform = flat ? 'none' : 'translateY(' + -delta * 85 + 'px)'
  $('.counter>div>div').style.transform = 'scaleX(' + (0.1 + p * 0.9) + ')'
}
function schedule() {
  if (!raf) raf = requestAnimationFrame(paint)
}
addEventListener('scroll', schedule, { passive: true })
addEventListener('resize', schedule)
reduce.addEventListener('change', schedule)
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || still()) return
  dx = e.clientX / innerWidth - 0.5
  dy = e.clientY / innerHeight - 0.5
  schedule()
})
history.scrollRestoration = 'manual'
const hash = views.findIndex((b) => '#' + b.dataset.view === location.hash)
if (params.has('p')) scrollTo(0, clamp(Number(params.get('p'))) * reach())
else go(hash >= 0 ? hash : params.has('brief') ? 2 : 0, true)
paint()
if (capture)
  Promise.allSettled([document.fonts.ready, ...Array.from(document.images, (img) => img.decode())]).then(
    () => {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          document.body.id = 'screenshot-ready'
        }),
      )
    },
  )

// Fine reflected light on the water. Only draw while the coast is visible.
const sea = $('.coast-bg canvas'),
  ctx = sea.getContext('2d')
sea.width = 1200
sea.height = 675
const ripples = Array.from({ length: 100 }, (_, i) => [
  (i * 211) % 430,
  402 + ((i * 37) % 230),
  i * 0.35,
])
function wave(ms) {
  if (current !== 0 || still() || document.hidden) {
    ctx.clearRect(0, 0, 1200, 675)
    return
  }
  ctx.clearRect(0, 0, 1200, 675)
  for (const [x, y, a] of ripples) {
    ctx.fillStyle = 'rgba(178,214,235,' + 0.043 * (1 + Math.cos(a + ms * 0.0015)) + ')'
    ctx.fillRect(x + 12 * Math.sin(a + ms * 0.0006), y, 4 + 11 * Math.sin(a), 0.8)
  }
  waveId = requestAnimationFrame(wave)
}
let waveId
function startWaves() {
  cancelAnimationFrame(waveId)
  if (!document.hidden) waveId = requestAnimationFrame(wave)
}
new MutationObserver(startWaves).observe(chapters[0], { attributes: true, attributeFilter: ['inert'] })
reduce.addEventListener('change', startWaves)
document.addEventListener('visibilitychange', startWaves)
startWaves()

// Local filtered noise with slow swells. No audio request or autoplay.
let sound
$('#sound').onclick = async () => {
  if (!sound) {
    sound = new AudioContext()
    const noise = sound.createBuffer(1, sound.sampleRate * 6, sound.sampleRate)
    const samples = noise.getChannelData(0)
    for (let j = 0; j < samples.length; j++) samples[j] = Math.random() * 2 - 1
    const source = sound.createBufferSource(),
      filter = sound.createBiquadFilter(),
      volume = sound.createGain()
    source.buffer = noise
    source.loop = true
    filter.frequency.value = 670
    volume.gain.value = 0.13
    const swell = sound.createOscillator(),
      depth = sound.createGain()
    swell.frequency.value = 0.105
    depth.gain.value = 0.087
    swell.connect(depth).connect(volume.gain)
    source.connect(filter).connect(volume).connect(sound.destination)
    swell.start()
    source.start()
  }
  const on = $('#sound').getAttribute('aria-pressed') === 'false'
  if (on) await sound.resume()
  else await sound.suspend()
  $('#sound').setAttribute('aria-pressed', String(on))
  $('#sound span').textContent = on ? text('海声开', 'Sound on') : text('海声关', 'Sound off')
}
