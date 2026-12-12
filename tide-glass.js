// Leon adapter for the upstream Liquid Glass engine. Keep native buttons as the fallback.
;(() => {
  const bar = document.querySelector('figcaption')
  const buttons = [...bar.querySelectorAll('[data-view]')]
  const engine = window.GeoGlass?.getGlassEngine()
  if (!engine) return

  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  bar.prepend(canvas)
  const center = { x: 0, v: 0 },
    width = { x: 0, v: 0 }
  const spring = { omega: 24, zeta: 0.78 }
  let x, w, h, y
  function measure(snap) {
    const active = buttons.find((b) => b.getAttribute('aria-pressed') === 'true')
    w = active.offsetWidth
    h = active.offsetHeight
    x = active.offsetLeft + w / 2
    y = active.offsetTop + h / 2
    if (snap) {
      center.x = x
      width.x = w
      center.v = width.v = 0
    }
    view.dirty = true
    engine.wake()
  }
  const view = {
    canvas,
    ctx: canvas.getContext('2d'),
    dirty: true,
    visible: true,
    step(dt, reduced) {
      const moving =
        Math.abs(center.x - x) + Math.abs(width.x - w) + Math.abs(center.v) + Math.abs(width.v) > 0.05
      if (reduced || !moving) {
        center.x = x
        width.x = w
        center.v = width.v = 0
        return false
      }
      GeoGlass.stepSpring(center, x, spring, dt)
      GeoGlass.stepSpring(width, w, spring, dt)
      return true
    },
    lens() {
      const rect = bar.getBoundingClientRect()
      const padding = 10,
        half = width.x / 2 + Math.min(7, Math.abs(center.v) / 180)
      return {
        left: center.x - half - padding,
        top: y - h / 2 - padding,
        width: 2 * (half + padding),
        height: h + 2 * padding,
        unit: h / 120,
        cx: half + padding,
        cy: h / 2 + padding,
        hx: half,
        hy: h / 2,
        radius: h / 2,
        bodyX: 0,
        screenX: rect.left + center.x,
        screenY: rect.top + y,
        bevel: 32,
        shadow: 0.18,
        shadowSoftness: 8,
        shadowOffset: 4,
        strength: 0.92,
        color: [0.32, 0.39, 0.44],
        surface: [0.22, 0.28, 0.34],
        edgeClear: 0.32,
        borderAlpha: 0.62,
        cursorLight: true,
      }
    },
    drawn() {
      bar.classList.add('lit')
    },
    lost() {
      bar.classList.remove('lit')
      canvas.hidden = true
    },
  }
  measure(true)
  engine.add(view)
  new ResizeObserver(() => measure(true)).observe(bar)
  new MutationObserver(() => measure(false)).observe(bar, {
    attributes: true,
    subtree: true,
    attributeFilter: ['aria-pressed'],
  })
  new IntersectionObserver(([entry]) => {
    view.visible = entry.isIntersecting
    if (view.visible) measure(true)
  }).observe(bar)
})()
