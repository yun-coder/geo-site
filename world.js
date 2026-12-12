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
  note = $('output')
document.querySelectorAll('[data-contact]').forEach((b) => (b.onclick = () => dialog.showModal()))
$('.close').onclick = () => dialog.close()
if (/^[012]$/.test(params.get('brief'))) {
  $('select').selectedIndex = Number(params.get('brief')) + 1
  dialog.showModal()
}
function brief() {
  return $('select').value + '\n' + $('textarea').value.trim()
}
form.onsubmit = (e) => {
  e.preventDefault()
  location.href =
    'mailto:pandazhangnj@gmail.com?subject=' +
    encodeURIComponent(text('独立站咨询 — ', 'Website enquiry — ') + $('select').value) +
    '&body=' +
    encodeURIComponent(brief())
  note.textContent = text(
    '没有打开邮件应用？可复制需求后手动发送。',
    'No email app? Copy the brief instead.',
  )
}
$('#copy').onclick = async () => {
  if (!form.reportValidity()) return
  try {
    await navigator.clipboard.writeText(brief())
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
const monitor = $('.desktop')
const evening = $('.evening')
const screens = Array.from(document.querySelectorAll('.grid a'), (link, index) => {
  const slide = new Image()
  slide.alt = ''
  slide.src = 'assets/screen-' + index + '-' + lang + '.webp'
  slide.hidden = index !== 0
  $('.display').append(slide)
  function choose() {
    screens.forEach((img, n) => img.hidden = n !== index)
  }
  link.addEventListener('mouseenter', choose)
  link.addEventListener('focus', choose)
  link.addEventListener('touchstart', choose, {passive:true})
  return slide
})
const coast = $('.coast'),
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
  const sunset = flat ? Number(i === 3) : ease((t-2.32)/.36)
  const inside = flat ? Number(i >= 2) : ease((t-1.32)/.36)
  const drift = flat ? 0 : Math.max(0, t - 1)
  const x = still() ? 0 : dx,
    y = still() ? 0 : dy
  const spare = Math.max(0, coast.offsetWidth - innerWidth)
  const pan = mobile ? -0.285 * spare : -0.11 * spare
  coast.style.visibility = door >= 1 ? 'hidden' : 'visible'
  coast.style.transform =
    'translate3d(' + (pan + x * 5) + 'px,' + y * 4 + 'px,0) scale(' + (1.035 + zoom * 0.65) + ')'
  room.style.visibility = door === 0 || inside === 1 ? 'hidden' : 'visible'
  room.style.opacity = door
  room.style.transform = 'translate3d('+(-spare*(mobile ? .305 : .05)+x*8)+'px,'+y*5+'px,0) scale('+(1.035+drift*.145)+')'
  monitor.style.visibility = inside === 0 || sunset === 1 ? 'hidden' : 'visible'
  monitor.style.opacity = inside
  const screenScale = mobile ? Math.max(.99,Math.min(1.15,.91*innerWidth/(coast.offsetWidth*.219))) : 1.43
  const screenLeft = mobile ? -.154*coast.offsetWidth : .714*innerWidth-.5*innerWidth-.154*coast.offsetWidth
  monitor.style.transformOrigin = '65.4% 57%'
  monitor.style.transform = 'translate3d('+(screenLeft+x*6)+'px,'+ (mobile ? -innerHeight*.265 : y*6-26)+'px,0) scale('+(screenScale+(flat?0:(t-2)*.065))+')'
  evening.style.visibility = sunset === 0 ? 'hidden' : 'visible'
  evening.style.opacity = sunset
  evening.style.transform = 'translate3d('+(-spare*(mobile ? .336 : .08)+x*7)+'px,'+y*6+'px,0) scale('+(1.04+(1-sunset)*.1)+')'
  branches.style.visibility = door >= 1 ? 'hidden' : 'visible'
  branches.style.opacity = 1 - door
  branches.style.transformOrigin = 'center'
  branches.style.transform =
    'translate3d(' + -x * 19 + 'px,' + -y * 12 + 'px,0) scale(' + (1.075 + (zoom - sunset) * 0.66) + ')'
  $('.shade').style.setProperty(
    '--dim',
    0.12 * door - 0.09 * gallery + (mobile ? 0.10 * (door-gallery) : 0),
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
const sea = $('.coast canvas'),
  ctx = sea.getContext('2d')
sea.width = 1200
sea.height = 675
const ripples = Array.from({ length: 100 }, (_, i) => [
  (i * 211) % 430,
  402 + ((i * 37) % 230),
  i * 0.35,
])
function wave(ms) {
  if (current !== 0 || still()) {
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
  waveId = requestAnimationFrame(wave)
}
new MutationObserver(startWaves).observe(chapters[0], { attributes: true, attributeFilter: ['inert'] })
reduce.addEventListener('change', startWaves)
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
