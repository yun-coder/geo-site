// Maison Crumb-style scroll-scrubbed editorial engine for Olea / Forma / Pulse demos
const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]
const q = new URLSearchParams(location.search)
const id = Math.max(0, ['0', '1', '2'].indexOf(q.get('site')))
const en = (q.get('lang') || localStorage.getItem('leon-lang') || 'zh').toLowerCase().startsWith('en')
const lang = en ? 'en' : 'zh'
const t = (zh, eng) => (en ? eng : zh)

const DATA = [
  {
    key: 'olea',
    name: 'Olea',
    darkHero: false,
    darkDetail: true,
    focusX: 0.72,
    actionLabel: t('加入购物袋 · ¥268', 'Add to bag · $38'),
    specs: [
      [t('冷压初榨', 'Cold-pressed'), t('西班牙橄榄果油', 'Olive & squalane')],
      [t('净含量', 'Volume'), '30 ml · UV Glass'],
      [t('适用', 'Ritual'), t('夜间修护保湿', 'Evening facial care')],
    ],
    beats: [
      [t('精华油', 'Oil'), '01 · OLEA BOTANICAL CARE', 'Olea', t('一滴油，一刻安静。', 'A quieter ritual.'), t('晚间洁面后，给自己留一分钟。橄榄果油与角鲨烷，装进一瓶琥珀色的晚安。', 'An evening facial oil with olive and squalane. One quiet minute before bed.')],
      [t('配方', 'Formula'), '02 · INGREDIENTS', t('一枚橄榄', 'The olive'), t('橄榄果油 · 角鲨烷 · 维生素 E', 'Olive oil · Squalane · Vitamin E'), t('把一滴油放在指尖，转动手腕，看深金色的油珠在光里慢慢铺开。', 'Tilt a drop towards the light and watch the deep gold spread across your fingertips.')],
      [t('仪式', 'Ritual'), '03 · NIGHT RITUAL', t('掌心温热', 'Two drops'), t('夜间护理 · 30 ml', 'Evening care · 30 ml'), t('清洁后取两滴，在掌心轻轻搓开。从双颊开始，慢慢按压至额头和下颌。', 'Warm two drops in your palms after cleansing. Press gently from the cheeks to the forehead and jaw.')],
    ],
  },
  {
    key: 'forma',
    name: 'Forma',
    darkHero: false,
    darkDetail: true,
    focusX: 0.64,
    actionLabel: t('查看构图网格 ＋', 'Show grid ＋'),
    specs: [
      [t('建筑面积', 'Area'), '320 m²'],
      [t('主要材质', 'Materials'), t('清水混凝土 · 橡木', 'Raw concrete · Oak')],
      [t('朝向', 'Orientation'), t('西向海平线落地窗', 'West-facing sea glass')],
    ],
    beats: [
      [t('建筑', 'House'), '01 · FORMA COAST 01', 'Forma', t('海岸之家', 'Coast House'), t('一座面向大海的混凝土住宅。沿着松树下的台阶，走进被海风和日光环绕的家。', 'A concrete house by the sea. Follow the steps beneath the pines into a home shaped by daylight.')],
      [t('空间', 'Interior'), '02 · LIVING ROOM', t('把海引入室内', 'A sea view'), t('起居室 · 朝西的落地窗', 'Living room · West-facing glass'), t('傍晚的斜阳沿着木地板漫进客厅。窗框避开了坐下时的视线，海平线正好落在眼前。', 'Low sun reaches across the oak floor. From the lounge chair, an uninterrupted horizon fills the window.')],
      [t('材料', 'Materials'), '03 · MATERIALS', t('光的纹理', 'Light & grain'), t('沿海坡地 · 320 m²', 'Coastal hillside · 320 m²'), t('清水混凝土留下松枝的影子，橡木接住落日的暖色。细窄的铝框把两种质感连在一起。', 'Pine shadows move across raw concrete. Oak catches the last of the sun. Slim aluminium frames join the two.')],
    ],
  },
  {
    key: 'pulse',
    name: 'Pulse',
    darkHero: true,
    darkDetail: true,
    focusX: 0.7,
    actionLabel: t('▶ 试听 6 秒空间音效', '▶ Play 6s stereo demo'),
    specs: [
      [t('声学单元', 'Drivers'), t('40 mm 动圈', '40 mm dynamic')],
      [t('机身重量', 'Weight'), '240 g'],
      [t('线材接口', 'Cable'), t('可拆编织 3.5 mm', 'Detachable 3.5 mm')],
    ],
    beats: [
      [t('耳机', 'Pulse'), '01 · P–01 STEREO', 'Pulse', t('戴上。入声。', 'Sound on.'), t('戴好耳机，播放六秒合成旋律。跟着音符，听声音在左右声道之间移动。', 'Put on your headphones. Follow a six-second synth phrase as it moves between left and right.')],
      [t('声学', 'Acoustics'), '02 · ACOUSTICS', t('贴近声音', 'Up close'), t('40 mm 动圈单元', '40 mm dynamic drivers'), t('柔软织物贴合耳廓，封闭式耳罩包住双耳。再听一遍，留意每个音符消散的瞬间。', 'Soft woven cushions wrap around closed-back earcups. Listen again for the tail of each note.')],
      [t('规格', 'Specs'), '03 · HARDWARE', t('轻装出发', 'Travel light'), t('240 g · 3.5 mm', '240 g · 3.5 mm'), t('哑光铝合金与编织线材相接。拔下橙色音频线，耳机和线材可以分开收纳。', 'Brushed aluminium meets a woven cable. Unplug the orange lead to pack the headphones separately.')],
    ],
  },
][id]

// Hydrate copy & links
document.documentElement.lang = lang
document.body.className = DATA.key + (DATA.darkHero ? ' tone-dark' : '')
document.title = DATA.name + ' / Leon’s World Demo'
$('#demo-badge').textContent = DATA.name.toUpperCase() + ' DEMO'
$('#back').href = './?lang=' + lang + '#home'
$('#lang-btn').textContent = en ? '中文' : 'EN'
$('#lang-btn').href = 'demo.html?site=' + id + '&lang=' + (en ? 'zh' : 'en')
$('#use-btn').href = './?lang=' + lang + '&brief=' + id
$('#use-btn').textContent = t('用这套建站 →', 'Use design →')
$('#scroll-hint').textContent = t('向下滚动 或 点击右上角自动播放', 'Scroll or click Auto play')

$$('.site-tabs a').forEach((a, idx) => {
  a.href = 'demo.html?site=' + idx + '&lang=' + lang
  a.classList.toggle('active', idx === id)
})

const navBtns = $$('.chapters-nav button')
const railBtns = $$('.rail button')
const beatEls = $$('.beat')

DATA.beats.forEach((b, idx) => {
  navBtns[idx].textContent = b[0]
  $('#b' + idx + '-eyebrow').textContent = b[1]
  $('#b' + idx + '-title').textContent = b[2]
  $('#b' + idx + '-sub').textContent = b[3]
  $('#b' + idx + '-desc').textContent = b[4]
})

$('#b0-next').textContent = DATA.beats[1][0] + ' →'
$('#b1-next').textContent = DATA.beats[2][0] + ' →'
$('#b0-action').textContent = DATA.actionLabel
$('#b2-action').textContent = DATA.actionLabel
$('#b2-use').href = './?lang=' + lang + '&brief=' + id
$('#b2-use').textContent = t('用这套建站 ↗', 'Use design ↗')
const nextId = (id + 1) % 3
const nextName = ['Olea', 'Forma', 'Pulse'][nextId]
$('#b2-another').href = 'demo.html?site=' + nextId + '&lang=' + lang
$('#b2-another').textContent = t('下一套 · ', 'Next · ') + nextName + ' →'

const specList = $('#b2-specs')
DATA.specs.forEach(([k, v]) => {
  const li = document.createElement('li')
  li.innerHTML = '<strong>' + k + '</strong><span>' + v + '</span>'
  specList.append(li)
})

// Load hero + detail plates
const heroImg = new Image()
heroImg.src = 'assets/' + DATA.key + '.webp'
const detailImg = new Image()
detailImg.src = 'assets/' + DATA.key + '-detail.webp'

const canvas = $('#stage-canvas')
const ctx = canvas.getContext('2d', { alpha: false })
const numEl = $('.chapter-num')
const hintEl = $('#scroll-hint')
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
const smoothstep = (x) => x * x * (3 - 2 * x)

function drawCover(img, alpha, scale, offX, offY, focusX = 0.5) {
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
  const dx = (vw - dw) * focusX + offX
  const dy = (vh - dh) * 0.5 + offY
  ctx.globalAlpha = alpha
  ctx.drawImage(img, dx, dy, dw, dh)
}

function setActive(idx) {
  if (idx === activeIdx) return
  activeIdx = idx
  beatEls.forEach((el, j) => {
    const on = j === idx
    el.classList.toggle('active', on)
    el.inert = !on
  })
  navBtns.forEach((b, j) => b.setAttribute('aria-current', String(j === idx)))
  railBtns.forEach((b, j) => b.setAttribute('aria-current', String(j === idx)))
  numEl.textContent = '0' + (idx + 1)
}

function goToBeat(idx) {
  stopAutoPlay()
  scrollTo({ top: (reach() * clamp(idx, 0, 2)) / 2, behavior: reduce.matches ? 'instant' : 'smooth' })
}

navBtns.forEach((b, i) => (b.onclick = () => goToBeat(i)))
railBtns.forEach((b, i) => (b.onclick = () => goToBeat(i)))
$('#b0-next').onclick = () => goToBeat(1)
$('#b1-next').onclick = () => goToBeat(2)

function stopAutoPlay() {
  if (!autoPlaying) return
  autoPlaying = false
  playBtn.setAttribute('aria-pressed', 'false')
  playBtn.querySelector('span').textContent = t('自动播放', 'Auto play')
}
function startAutoPlay() {
  if (currentP >= 0.995) scrollTo({ top: 0, behavior: 'instant' })
  autoPlaying = true
  playBtn.setAttribute('aria-pressed', 'true')
  playBtn.querySelector('span').textContent = t('暂停播放', 'Pause')
}
playBtn.onclick = () => (autoPlaying ? stopAutoPlay() : startAutoPlay())
addEventListener('wheel', stopAutoPlay, { passive: true })
addEventListener('touchstart', stopAutoPlay, { passive: true })
addEventListener('scroll', () => {
  targetP = clamp(scrollY / reach())
  hintEl.classList.toggle('hidden', targetP > 0.05)
}, { passive: true })
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || reduce.matches) return
  ptrX = (e.clientX / vw - 0.5) * 2
  ptrY = (e.clientY / vh - 0.5) * 2
})
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return
  if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); goToBeat(activeIdx + 1) }
  else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); goToBeat(activeIdx - 1) }
  else if (e.key === ' ') { e.preventDefault(); autoPlaying ? stopAutoPlay() : startAutoPlay() }
})

function tick(ts) {
  const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016
  lastTs = ts

  if (autoPlaying && !document.hidden) {
    const nextY = scrollY + reach() * (dt / 10.5)
    if (nextY >= reach()) { scrollTo(0, reach()); stopAutoPlay() }
    else scrollTo(0, nextY)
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

  const pos = currentP * 2
  setActive(Math.round(pos))

  // Smooth dissolve from hero (0..0.38) into detail macro (0.38..1.0)
  const dissolve = smoothstep(clamp((currentP - 0.22) / 0.28))
  const isDark = dissolve > 0.45 ? DATA.darkDetail : DATA.darkHero
  document.body.classList.toggle('tone-dark', isDark)

  ctx.globalAlpha = 1
  ctx.fillStyle = getComputedStyle(document.body).getPropertyValue('--bg')
  ctx.fillRect(0, 0, vw, vh)

  const ox = -smoothX * 10
  const oy = -smoothY * 6
  const heroScale = 1.03 + currentP * 0.26
  const detailScale = 1.04 + Math.max(0, currentP - 0.35) * 0.18

  drawCover(heroImg, 1 - dissolve * 0.98, heroScale, ox, oy, DATA.focusX)
  if (dissolve > 0.002) {
    drawCover(detailImg, dissolve, detailScale, -ox * 1.15, -oy * 1.15, 0.72)
  }

  requestAnimationFrame(tick)
}
requestAnimationFrame(tick)

// Template-specific micro-interactions (Olea bag, Forma grid, Pulse stereo synth)
let bagCount = 0
let audioCtx = null
const actionBtns = [$('#b0-action'), $('#b2-action')]
const outEls = [$('#b0-out'), $('#b2-out')]
const resetBtns = $$('.reset-btn')

resetBtns.forEach((btn) => {
  btn.textContent = t('清空', 'Clear')
  btn.onclick = () => {
    bagCount = 0
    outEls.forEach((o) => (o.textContent = ''))
    resetBtns.forEach((r) => (r.hidden = true))
  }
})

function stopAudio() {
  if (audioCtx) audioCtx.close()
  audioCtx = null
  actionBtns.forEach((b) => {
    b.textContent = DATA.actionLabel
    b.classList.remove('playing')
  })
}
addEventListener('pagehide', stopAudio)

async function runAction() {
  if (id === 0) {
    bagCount++
    const msg = t('演示购物袋 · ' + bagCount + ' 件 · ¥' + 268 * bagCount, 'Demo bag · ' + bagCount + ' × $38 = $' + 38 * bagCount)
    outEls.forEach((o) => (o.textContent = msg))
    resetBtns.forEach((r) => (r.hidden = false))
  } else if (id === 1) {
    const on = document.body.classList.toggle('plan')
    const label = on ? t('关闭构图网格 −', 'Hide grid −') : DATA.actionLabel
    actionBtns.forEach((b) => {
      b.textContent = label
      b.setAttribute('aria-pressed', String(on))
    })
  } else {
    if (audioCtx) { stopAudio(); return }
    const audio = (audioCtx = new AudioContext())
    try { await audio.resume() } catch { stopAudio(); return }
    actionBtns.forEach((b) => {
      b.textContent = t('■ 停止试听', '■ Stop')
      b.classList.add('playing')
    })
    const base = audio.currentTime
    for (let i = 0; i < 12; i++) {
      const osc = audio.createOscillator(), gain = audio.createGain(), pan = audio.createStereoPanner()
      const start = base + i * 0.5
      osc.frequency.value = [220, 329.63, 440, 554.37, 493.88, 329.63][i % 6]
      pan.pan.value = Math.sin(i * 1.2) * 0.85
      gain.gain.setValueAtTime(0, start).linearRampToValueAtTime(0.09, start + 0.03).exponentialRampToValueAtTime(0.0001, start + 0.49)
      osc.connect(gain).connect(pan).connect(audio.destination)
      osc.start(start)
      osc.stop(start + 0.5)
      if (i === 11) osc.onended = () => { if (audio === audioCtx) stopAudio() }
    }
  }
}

actionBtns.forEach((b) => (b.onclick = runAction))
