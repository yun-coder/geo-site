// Maison Crumb-style scroll-scrubbed 6-act editorial engine for Leon's World
const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]
const params = new URLSearchParams(location.search)

// 1. Language handling (ZH default, EN via ?lang=en or localStorage)
const en = !(params.get('lang') || localStorage.getItem('leon-lang') || navigator.language)
  .toLowerCase()
  .startsWith('zh')
const lang = en ? 'en' : 'zh'
const text = (zh, eng) => (en ? eng : zh)

if (en) {
  document.documentElement.lang = 'en'
  document.title = 'Leon’s World | Bilingual Web Design & Development'
  $('meta[name=description]').content =
    'Independent front-end engineer building high-craft bilingual websites for global brands. Scroll through the 6-stage craft process and start your project.'
  $$('[data-en]').forEach((el) => {
    el.innerHTML = el.dataset.en
  })
  $('input[name=contact]').placeholder = 'Your email, WhatsApp or WeChat (required)'
  $('textarea[name=brief]').placeholder = 'Product, target markets, budget and ideal launch date…'
}

$('#lang-btn').textContent = en ? '中文' : 'EN'
$('#lang-btn').onclick = () => {
  const url = new URL(location.href)
  const next = en ? 'zh' : 'en'
  localStorage.setItem('leon-lang', next)
  url.searchParams.set('lang', next)
  url.searchParams.delete('brief')
  location.assign(url)
}

$$('a[data-demo]').forEach((a) => {
  a.href = 'demo.html?site=' + a.dataset.demo + '&lang=' + lang
})

// 2. Load 6 camera-locked studio keyframes
const SCENE_SRCS = [
  'assets/mc-01.webp',
  'assets/mc-02.webp',
  'assets/mc-03.webp',
  'assets/mc-04.webp',
  'assets/mc-05.webp',
  'assets/mc-06.webp',
]
const images = SCENE_SRCS.map((src) => {
  const img = new Image()
  img.decoding = 'async'
  img.src = src
  return img
})

const canvas = $('#stage-canvas')
const ctx = canvas.getContext('2d', { alpha: false })
const beats = $$('.beat')
const navBtns = $$('.chapters-nav button')
const railBtns = $$('.rail button')
const numEl = $('.chapter-num')
const hintEl = $('.scroll-hint')
const playBtn = $('#autoplay-btn')
const reduce = matchMedia('(prefers-reduced-motion: reduce)')

let vw = innerWidth,
  vh = innerHeight,
  dpr = Math.min(devicePixelRatio || 1, 2)
let targetP = 0,
  currentP = 0,
  activeIdx = -1
let ptrX = 0,
  ptrY = 0,
  smoothX = 0,
  smoothY = 0
let autoPlaying = false
let lastTs = 0

// Subtle warm sunlit dust motes
const motes = Array.from({ length: 24 }, (_, i) => ({
  x: (i * 0.37) % 1,
  y: (i * 0.61) % 1,
  r: 0.9 + (i % 3) * 0.65,
  s: 0.008 + (i % 5) * 0.004,
  a: 0.14 + (i % 4) * 0.06,
  p: i * 1.1,
}))

function resize() {
  vw = innerWidth
  vh = innerHeight
  dpr = Math.min(devicePixelRatio || 1, 2)
  canvas.width = Math.round(vw * dpr)
  canvas.height = Math.round(vh * dpr)
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
}
resize()
addEventListener('resize', resize)

const reach = () => Math.max(1, document.documentElement.scrollHeight - innerHeight)
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smoothstep = (t) => t * t * (3 - 2 * t)

function drawCover(img, alpha, scale, offX, offY) {
  if (!img.complete || !img.naturalWidth || alpha <= 0.002) return
  const ir = img.naturalWidth / img.naturalHeight
  const vr = vw / vh
  let dw, dh
  if (vr > ir) {
    dw = vw * scale
    dh = dw / ir
  } else {
    dh = vh * scale
    dw = dh * ir
  }
  const dx = (vw - dw) * 0.5 + offX
  const dy = (vh - dh) * 0.5 + offY
  ctx.globalAlpha = alpha
  ctx.drawImage(img, dx, dy, dw, dh)
}

function setActive(idx) {
  if (idx === activeIdx) return
  activeIdx = idx
  beats.forEach((b, j) => {
    const on = j === idx
    b.classList.toggle('active', on)
    b.inert = !on
  })
  navBtns.forEach((b, j) => b.setAttribute('aria-current', String(j === idx)))
  railBtns.forEach((b, j) => b.setAttribute('aria-current', String(j === idx)))
  numEl.textContent = '0' + (idx + 1)
}

function goToScene(idx) {
  stopAutoPlay()
  const y = (reach() * clamp(idx, 0, 5)) / 5
  scrollTo({ top: y, behavior: reduce.matches ? 'instant' : 'smooth' })
}

navBtns.forEach((b, i) => (b.onclick = () => goToScene(i)))
railBtns.forEach((b, i) => (b.onclick = () => goToScene(i)))
$('#explore-btn').onclick = () => goToScene(1)

// Auto-play toggle (signature Maison Crumb feature)
function stopAutoPlay() {
  if (!autoPlaying) return
  autoPlaying = false
  playBtn.setAttribute('aria-pressed', 'false')
  playBtn.querySelector('span').textContent = text('自动播放', 'Auto play')
}

function startAutoPlay() {
  if (currentP >= 0.995) scrollTo({ top: 0, behavior: 'instant' })
  autoPlaying = true
  playBtn.setAttribute('aria-pressed', 'true')
  playBtn.querySelector('span').textContent = text('暂停播放', 'Pause')
}

playBtn.onclick = () => (autoPlaying ? stopAutoPlay() : startAutoPlay())
addEventListener('wheel', stopAutoPlay, { passive: true })
addEventListener('touchstart', stopAutoPlay, { passive: true })

addEventListener('scroll', () => {
  targetP = clamp(scrollY / reach())
  hintEl.classList.toggle('hidden', targetP > 0.04)
}, { passive: true })

addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || reduce.matches) return
  ptrX = (e.clientX / vw - 0.5) * 2
  ptrY = (e.clientY / vh - 0.5) * 2
})

addEventListener('keydown', (e) => {
  if ($('#brief-dialog').open || $('#gallery-dialog').open || e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
    e.preventDefault()
    goToScene(activeIdx + 1)
  } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
    e.preventDefault()
    goToScene(activeIdx - 1)
  } else if (e.key === ' ') {
    e.preventDefault()
    autoPlaying ? stopAutoPlay() : startAutoPlay()
  }
})

// 60fps render loop with silky Lerp scrub
function tick(ts) {
  const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016
  lastTs = ts

  if (autoPlaying && !document.hidden) {
    const nextY = scrollY + reach() * (dt / 16.5)
    if (nextY >= reach()) {
      scrollTo(0, reach())
      stopAutoPlay()
    } else {
      scrollTo(0, nextY)
    }
  }

  targetP = clamp(scrollY / reach())
  if (reduce.matches) {
    currentP = targetP
    smoothX = smoothY = 0
  } else {
    currentP += (targetP - currentP) * 0.095
    smoothX += (ptrX - smoothX) * 0.08
    smoothY += (ptrY - smoothY) * 0.08
  }

  const pos = currentP * 5
  const i0 = Math.min(5, Math.floor(pos))
  const i1 = Math.min(5, i0 + 1)
  const frac = smoothstep(pos - i0)
  setActive(Math.round(pos))

  ctx.globalAlpha = 1
  ctx.fillStyle = '#e6dfd3'
  ctx.fillRect(0, 0, vw, vh)

  const ox = -smoothX * 9
  const oy = -smoothY * 6
  const scaleA = 1.02 + frac * 0.028
  const scaleB = 1.045 - frac * 0.025

  drawCover(images[i0], 1, scaleA, ox, oy)
  if (i1 !== i0 && frac > 0.002) {
    drawCover(images[i1], frac, scaleB, ox * 1.1, oy * 1.1)
  }

  // Subtle floating sunlit dust motes
  if (!reduce.matches && !document.hidden) {
    ctx.globalAlpha = 1
    for (const m of motes) {
      const mx = ((m.x + ts * 0.000012 * m.s * 80) % 1) * vw
      const my = ((m.y - ts * 0.000018 * m.s * 60 + 10) % 1) * vh
      const pulse = 0.55 + 0.45 * Math.sin(ts * 0.0014 + m.p)
      ctx.fillStyle = 'rgba(255, 250, 240, ' + (m.a * pulse).toFixed(3) + ')'
      ctx.beginPath()
      ctx.arc(mx, my, m.r, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  requestAnimationFrame(tick)
}

// Initial state & hash routing
const hashMap = { '#home': 0, '#process': 1, '#work': 5, '#about': 5 }
if (hashMap[location.hash] !== undefined) {
  scrollTo({ top: (reach() * hashMap[location.hash]) / 5, behavior: 'instant' })
}
requestAnimationFrame(tick)

// 3. Modals (Inquiry + Template Gallery) with closedby Safari fallback
function bindLightDismiss(dlg) {
  if ('closedBy' in HTMLDialogElement.prototype) return
  dlg.addEventListener('click', (e) => {
    if (e.target !== dlg) return
    const r = dlg.getBoundingClientRect()
    if (r.top <= e.clientY && e.clientY <= r.bottom && r.left <= e.clientX && e.clientX <= r.right) return
    dlg.close()
  })
}

const briefDialog = $('#brief-dialog')
const galleryDialog = $('#gallery-dialog')
bindLightDismiss(briefDialog)
bindLightDismiss(galleryDialog)

$$('[data-contact]').forEach((b) => (b.onclick = () => {
  stopAutoPlay()
  briefDialog.showModal()
}))
$$('[data-gallery]').forEach((b) => (b.onclick = () => {
  stopAutoPlay()
  galleryDialog.showModal()
}))
$$('dialog .close').forEach((b) => (b.onclick = () => b.closest('dialog').close()))

if (/^[012]$/.test(params.get('brief'))) {
  $('#brief-template').selectedIndex = Number(params.get('brief')) + 1
  briefDialog.showModal()
} else if (params.get('brief') === 'landing') {
  $('#brief-template').selectedIndex = 4
  briefDialog.showModal()
} else if (params.get('brief') === 'business') {
  $('#brief-template').selectedIndex = 5
  briefDialog.showModal()
}

// 4. D1 /api/inquiry submission + mailto/copy fallback
const form = $('#brief-form')
const note = $('#brief-note')
const submitBtn = $('#submit-brief')

function briefText() {
  return (
    $('#brief-template').value +
    '\n' +
    text('联系方式：', 'Contact: ') +
    $('input[name=contact]').value.trim() +
    '\n' +
    $('textarea[name=brief]').value.trim()
  )
}

function openMailto() {
  location.href =
    'mailto:pandazhangnj@gmail.com?subject=' +
    encodeURIComponent(text('独立站咨询 — ', 'Website enquiry — ') + $('#brief-template').value) +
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
        template: $('#brief-template').value,
        contact: $('input[name=contact]').value.trim(),
        brief: $('textarea[name=brief]').value.trim(),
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
    $('textarea[name=brief]').value = ''
  } catch {
    openMailto()
    note.textContent = text(
      '在线提交暂不可用，已尝试打开邮件应用；也可点击“复制”手动发送。',
      'Direct submit unavailable — opened email app instead, or click Copy.',
    )
  } finally {
    submitBtn.disabled = false
  }
}

$('#mailto-btn').onclick = () => {
  if (!form.reportValidity()) return
  openMailto()
}

$('#copy-btn').onclick = async () => {
  if (!form.reportValidity()) return
  try {
    await navigator.clipboard.writeText(briefText())
    note.textContent = text('已复制需求内容', 'Brief copied')
  } catch {
    $('textarea[name=brief]').select()
    note.textContent = text('请手动复制已选文字', 'Copy the selected text manually')
  }
}
