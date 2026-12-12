const q = new URLSearchParams(location.search)
const id = Math.max(0, ['0', '1', '2'].indexOf(q.get('site')))
const en = q.get('lang') === 'en',
  lang = en ? 'en' : 'zh'
const t = (zh, eng) => (en ? eng : zh),
  $ = (s) => document.querySelector(s)
const names = ['Olea', 'Forma', 'Pulse']
const name = names[id],
  asset = name.toLowerCase()
const stories = [
  [
    [
      t('精华油', 'Oil'),
      'OLEA / BOTANICAL CARE',
      'Olea',
      t('一滴油，一刻安静。', 'A quieter ritual.'),
      t(
        '晚间洁面后，给自己留一分钟。橄榄果油与角鲨烷，装进一瓶琥珀色的晚安。',
        'An evening facial oil with olive and squalane. One quiet minute before bed.',
      ),
    ],
    [
      t('配方', 'Formula'),
      '01 / INGREDIENTS',
      t('一枚橄榄', 'The olive'),
      t('橄榄果油 · 角鲨烷 · 维生素 E', 'Olive oil · Squalane · Vitamin E'),
      t(
        '把一滴油放在指尖，转动手腕，看深金色的油珠在光里慢慢铺开。',
        'Tilt a drop towards the light and watch the deep gold spread across your fingertips.',
      ),
    ],
    [
      t('使用方法', 'Ritual'),
      '02 / NIGHT RITUAL',
      t('掌心温热', 'Two drops'),
      t('夜间护理 · 30 ml', 'Evening care · 30 ml'),
      t(
        '清洁后取两滴，在掌心轻轻搓开。从双颊开始，慢慢按压至额头和下颌。',
        'Warm two drops in your palms after cleansing. Press gently from the cheeks to the forehead and jaw.',
      ),
    ],
  ],
  [
    [
      t('建筑', 'House'),
      'FORMA / COAST 01',
      'Forma',
      t('海岸之家', 'Coast House'),
      t(
        '一座面向大海的混凝土住宅。沿着松树下的台阶，走进被海风和日光环绕的家。',
        'A concrete house by the sea. Follow the steps beneath the pines into a home shaped by daylight.',
      ),
    ],
    [
      t('空间', 'Interior'),
      '01 / LIVING ROOM',
      t('把海引入室内', 'A sea view'),
      t('起居室 · 朝西的落地窗', 'Living room · West-facing glass'),
      t(
        '傍晚的斜阳沿着木地板漫进客厅。窗框避开了坐下时的视线，海平线正好落在眼前。',
        'Low sun reaches across the oak floor. From the lounge chair, an uninterrupted horizon fills the window.',
      ),
    ],
    [
      t('材料', 'Materials'),
      '02 / MATERIALS',
      t('光的纹理', 'Light & grain'),
      t('沿海坡地 · 320 m²', 'Coastal hillside · 320 m²'),
      t(
        '清水混凝土留下松枝的影子，橡木接住落日的暖色。细窄的铝框把两种质感连在一起。',
        'Pine shadows move across raw concrete. Oak catches the last of the sun. Slim aluminium frames join the two.',
      ),
    ],
  ],
  [
    [
      t('耳机', 'Pulse'),
      'P–01 / STEREO',
      'Pulse',
      t('戴上。入声。', 'Sound on.'),
      t(
        '戴好耳机，播放六秒合成旋律。跟着音符，听声音在左右声道之间移动。',
        'Put on your headphones. Follow a six-second synth phrase as it moves between left and right.',
      ),
    ],
    [
      t('声学', 'Acoustics'),
      '01 / ACOUSTICS',
      t('贴近声音', 'Up close'),
      t('40 mm 动圈单元', '40 mm dynamic drivers'),
      t(
        '柔软织物贴合耳廓，封闭式耳罩包住双耳。再听一遍，留意每个音符消散的瞬间。',
        'Soft woven cushions wrap around closed-back earcups. Listen again for the tail of each note.',
      ),
    ],
    [
      t('规格', 'Specs'),
      '02 / HARDWARE',
      t('轻装出发', 'Travel light'),
      t('240 g · 3.5 mm', '240 g · 3.5 mm'),
      t(
        '哑光铝合金与编织线材相接。拔下橙色音频线，耳机和线材可以分开收纳。',
        'Brushed aluminium meets a woven cable. Unplug the orange lead to pack the headphones separately.',
      ),
    ],
  ],
][id]
document.documentElement.lang = lang
document.body.className = asset
document.title = name + ' / Leon’s World Demo'
$('#hero').src = 'assets/' + asset + '.webp'
$('#closeup').src = 'assets/' + asset + '-detail.webp'
$('#back').href = './?lang=' + lang + '#work'
$('#back span').textContent = t('← 模板展厅', '← Templates')
$('#lang').textContent = en ? 'EN / 中' : '中 / EN'
$('#use').href = './?lang=' + lang + '&brief=' + id
$('#use').textContent = t('用这套建站 ↗', 'Use design ↗')
$('#another').href = 'demo.html?site=' + ((id + 1) % 3) + '&lang=' + lang
$('#another').textContent = t('下一套 · ', 'Next · ') + names[(id + 1) % 3] + ' →'
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const locked = () => reduced.matches || q.has('screenshot')
const nav = [...document.querySelectorAll('[data-view]')]
const reach = () => Math.max(1, document.documentElement.scrollHeight - innerHeight)
let active = -1,
  x = 0,
  y = 0,
  raf = 0
function go(n) {
  window.scrollTo({ top: (reach() * n) / 2, behavior: locked() ? 'instant' : 'smooth' })
}
nav.forEach((btn, n) => {
  btn.textContent = stories[n][0]
  btn.onclick = () => go(n)
})
$('#more').onclick = $('#next').onclick = () => go((active + 1) % 3)
function chapter(n) {
  const animate = active !== -1 && !locked()
  active = n
  const [, edition, title, heading, description] = stories[n]
  nav.forEach((btn, j) => btn.setAttribute('aria-pressed', String(j === n)))
  $('#edition').textContent = edition
  $('h1').textContent = title
  $('h2').textContent = heading
  $('p').textContent = description
  $('section').classList.toggle('inner', n > 0)
  $('.counter span').textContent = '0' + (n + 1)
  $('#more').textContent = n === 2 ? t('回到开头 ↑', 'Back to top ↑') : stories[n + 1][0] + ' ↓'
  $('#next').textContent = n === 2 ? t('返回首幕 ↑', 'Top ↑') : t('向下探索 ↓', 'Explore ↓')
  $('#lang').href = 'demo.html?site=' + id + '&lang=' + (en ? 'zh' : 'en') + '#' + n
  if (!q.has('screenshot')) history.replaceState(null, '', '#' + n)
  if (animate)
    $('section').animate(
      [
        { opacity: 0.2, filter: 'blur(4px)' },
        { opacity: 1, filter: 'none' },
      ],
      { duration: 360, easing: 'ease-out' },
    )
}
function frame() {
  raf = 0
  const p = Math.min(1, Math.max(0, scrollY / reach())),
    n = Math.round(2 * p)
  if (n !== active) chapter(n)
  const s = Math.min(1, Math.max(0, (p - 0.15) / 0.22))
  const dissolve = reduced.matches ? Number(n > 0) : s * s * (3 - 2 * s)
  const drift = locked() ? 0 : x,
    rise = locked() ? 0 : y
  const zoom = reduced.matches ? 0 : p
  $('#hero').style.transform =
    'translate3d(' + drift * 8 + 'px,' + rise * 6 + 'px,0) scale(' + (1.025 + 0.47 * zoom) + ')'
  $('#closeup').style.opacity = dissolve
  $('#closeup').style.transform =
    'translate3d(' +
    -drift * 14 +
    'px,' +
    -rise * 10 +
    'px,0) scale(' +
    (1.05 + 0.38 * Math.abs(zoom - 0.46)) +
    ')'
  $('section').style.transform = reduced.matches ? 'none' : 'translateY(' + (n - 2 * p) * 54 + 'px)'
  $('.counter>div>div').style.transform = 'scaleX(' + (0.1 + 0.9 * p) + ')'
}
function schedule() {
  if (!raf) raf = requestAnimationFrame(frame)
}
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse' || locked()) return
  x = e.clientX / innerWidth - 0.5
  y = e.clientY / innerHeight - 0.5
  schedule()
})
addEventListener('scroll', schedule, { passive: true })
addEventListener('resize', schedule)
reduced.addEventListener('change', schedule)
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return
  if (e.key === 'ArrowRight') go(Math.min(active + 1, 2))
  if (e.key === 'ArrowLeft') go(Math.max(active - 1, 0))
})
history.scrollRestoration = 'manual'
const initial = Number(location.hash.slice(1))
const start = q.has('p') ? Number(q.get('p')) : [0, 1, 2].includes(initial) ? initial / 2 : 0
window.scrollTo(0, start * reach())
frame()
if (q.has('screenshot'))
  Promise.allSettled([document.fonts.ready, ...Array.from(document.images, (img) => img.decode())]).then(
    () => {
      requestAnimationFrame(() => requestAnimationFrame(() => (document.body.id = 'screenshot-ready')))
    },
  )

const button = $('#action')
const action = [
  t('加入购物袋 · ¥268', 'Add to bag · $38'),
  t('查看构图网格 ＋', 'Show grid ＋'),
  t('▶ 试听 6 秒', '▶ Play 6s demo'),
][id]
button.textContent = action
let count = 0,
  ctx
$('#reset').textContent = t('清空', 'Clear')
$('#reset').onclick = () => {
  count = 0
  $('output').textContent = ''
  $('#reset').hidden = true
}
function stop() {
  if (ctx) ctx.close()
  ctx = null
  button.textContent = action
  button.classList.remove('playing')
}
addEventListener('pagehide', stop)
button.onclick = async () => {
  if (id === 0) {
    count++
    $('output').textContent = t(
      '演示购物袋 · ' + count + ' 件 · ¥' + 268 * count,
      'Demo bag · ' + count + ' × $38 = $' + 38 * count,
    )
    $('#reset').hidden = false
  } else if (id === 1) {
    const show = document.body.classList.toggle('plan')
    button.textContent = show ? t('关闭网格 −', 'Hide grid −') : action
    button.setAttribute('aria-pressed', String(show))
  } else {
    if (ctx) {
      stop()
      return
    }
    const audio = (ctx = new AudioContext())
    try {
      await audio.resume()
    } catch {
      if (ctx === audio) {
        stop()
        $('output').textContent = t('请允许播放音频', 'Allow audio playback')
      }
      return
    }
    if (ctx !== audio) return
    button.textContent = t('■ 停止', '■ Stop')
    button.classList.add('playing')
    const base = audio.currentTime
    for (let i = 0; i < 12; i++) {
      const osc = audio.createOscillator(),
        gain = audio.createGain(),
        pan = audio.createStereoPanner()
      const start = base + i * 0.5
      osc.frequency.value = [220, 329.63, 440, 554.37, 493.88, 329.63][i % 6]
      pan.pan.value = Math.sin(i * 1.2) * 0.85
      gain.gain
        .setValueAtTime(0, start)
        .linearRampToValueAtTime(0.09, start + 0.03)
        .exponentialRampToValueAtTime(0.0001, start + 0.49)
      osc.connect(gain).connect(pan).connect(audio.destination)
      osc.start(start)
      osc.stop(start + 0.5)
      if (i === 11)
        osc.onended = () => {
          if (audio === ctx) stop()
        }
    }
  }
}
