import {
  data,
  $,
  html,
  lang,
  night,
  reduce,
  tr,
  keys,
  name,
  group,
  media,
  movies,
  anim,
  clamp,
} from '../shared.js'
import { sheets, width, images, colors, pastels } from './paper.js'
import { renderer } from './render.js'
const tau = Math.PI * 2
export async function mount(el, go) {
  el.innerHTML = `<canvas id="grid" aria-hidden="true"></canvas>
 <section id="intro">
 <img class="poster" alt=""><video playsinline muted loop aria-hidden="true"></video>
 <div class="shadow"></div>
 <div class="signe"><strong></strong><div class="progress"><i></i></div></div>
 <button class="actor woman">${pic('mohan')}</button><button class="actor jian">${pic('jianzhou')}</button><button class="actor small">${pic('calico')}</button><button class="actor orange">${pic('ginger')}</button><button class="actor bird">${pic('blackbird')}</button>
 <h1 class="introtext"></h1>
 </section>
 <canvas class="notes" aria-hidden="true"></canvas>
 <nav id="rail"></nav><button id="read"><svg viewBox="0 0 24 24"><path d="M12 1 22 6V18L12 23 2 18V6Z M12 1V23M2 6 12 11 22 6M2 18 12 11 22 18"/></svg><span></span></button>
 <button id="scrollCue"></button><nav class="sr" id="direct"></nav>`
  function pic(id) {
    return '<img draggable="false" alt="" src="' + media(id) + '">'
  }
  const intro = $('#intro'),
    poster = $('.poster'),
    vid = $('#intro video'),
    rail = $('#rail'),
    read = $('#read'),
    cue = $('#scrollCue')
  let w,
    h,
    dpr,
    tall,
    offset = 0,
    goal = 0,
    max = 0,
    initial = 0,
    active = 0,
    isHome = true,
    doc,
    mapping,
    curves,
    loaded = false,
    wasVisible = false
  let hot = null,
    prev = 0,
    moved = false,
    press,
    dragSpeed = 0,
    prevTick = 0,
    needs = true,
    raf,
    wasTime = 0,
    open = 1
  const cursor = { x: 0, y: 0 },
    parallax = { x: 0, y: 0 }
  const bg = $('#grid').getContext('2d'),
    fx = $('.notes').getContext('2d')
  // Decoding offscreen chapters must not block navigation or the opening street scene.
  const bank = {}
  let complete = false
  const pictures = images(bank).then((assets) => {
    if (assets !== bank) Object.assign(bank, assets)
    complete = true
  })
  const engine = renderer(el)
  await Promise.race([pictures, new Promise((resolve) => setTimeout(resolve, 215))])
  const pool = new Map()
  function video(hit) {
    if (!hit?.film || reduce.matches) return null
    let v = pool.get(hit.id)
    if (!v) {
      v = document.createElement('video')
      v.muted = true
      v.playsInline = true
      v.loop = true
      v.src = '/media/' + hit.id + '.mp4'
      pool.set(hit.id, v)
    }
    if (v.paused) v.play().catch(() => {})
    return v.readyState >= 2 ? { hit, video: v } : null
  }
  const escapeText = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  const tail = () =>
    doc.chapters.at(-1).top +
    initial -
    Math.min(curves(tall ? 0.11 : 0.16), curves(0.86) - (tall ? 1050 : 1005))
  function build() {
    setHover(null)
    doc = sheets(bank, tall)
    engine.change(doc.specs)
    el.querySelector('#direct').innerHTML = doc.hits
      .map(
        (k) =>
          '<a href="' +
          (k.url || '#' + k.id) +
          '" ' +
          (k.url?.startsWith('http') ? 'target="_blank" rel="noopener"' : '') +
          '>' +
          escapeText(k.label || name(k.id)) +
          '</a>',
      )
      .join('')
    max = tail()
  }
  function setup() {
    const oldInit = initial,
      oldTall = tall,
      oldScroll = offset - oldInit
    const oldCh = doc?.chapters[active - 1],
      fraction = oldCh ? (oldScroll - oldCh.top) / oldCh.h : 0
    w = el.clientWidth
    h = el.clientHeight
    dpr = Math.min(devicePixelRatio || 1, 1.75)
    tall = w <= h
    for (let g of [bg, fx]) {
      g.canvas.width = Math.round(w * dpr)
      g.canvas.height = Math.round(h * dpr)
      g.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    engine.size(w, h, dpr)
    let k = (width * h) / w
    const cf = tall ? [1.42 * k, -0.31 * k, 0.01 * k] : [3.95 * k, -1.55 * k, 0.06 * k]
    curves = (t) => cf[0] * t + cf[1] * t * t + cf[2] * t * t * t
    const header = $('#mast').offsetHeight,
      base = tall
        ? Math.min(0.788 - 0.227 * Math.max(0, w / h - 0.49), header / h + Math.min(h * 0.75, w * 1.56) / h)
        : clamp(0.78 - 0.126 * Math.max(0, w / h - 1.72), 0.68, 0.78)
    initial = curves(base)
    if (!doc || tall !== oldTall) build()
    max = tail()
    if (oldInit)
      goal = offset = active
        ? clamp(doc.chapters[active - 1].top + fraction * doc.chapters[active - 1].h + initial, 0, max)
        : (offset / oldInit) * initial
    mapping = {
      mobile: tall,
      scroll: 0,
      base,
      header,
      p: [-initial, ...cf],
      f: [],
      sy(t) {
        return this.p[0] + curves(t)
      },
      sw(t) {
        return this.f[0] + this.f[1] * t + this.f[2] * t * t
      },
      project(s) {
        let u = 0,
          v = 1
        for (let i = 0; i < 16; i++) {
          let m = (u + v) / 2
          if (this.sy(m) > s) v = m
          else u = m
        }
        return (u + v) / 2
      },
      xy(x, y) {
        const q = this.project(y)
        return [w * (0.5 + (x / width - 0.5) * this.sw(q)), h * q]
      },
    }
    needs = true
  }
  function refresh() {
    intro.classList.toggle('night-scene', night)
    const source = night ? 'night' : 'day'
    if (vid.dataset.source !== source) {
      vid.dataset.source = source
      vid.classList.remove('ready')
      poster.src = media(source)
      vid.poster = media(source)
      vid.src = '/media/' + source + '.mp4'
      vid.onplaying = () => vid.classList.add('ready')
      if (!reduce.matches && isHome) vid.play().catch(() => {})
    }
    if (reduce.matches) vid.pause()
    else if (isHome && wasVisible && vid.paused) vid.play().catch(() => {})
    $('.signe strong').textContent = data.hero[lang][0]
    $('.introtext').innerHTML = data.hero[lang][1] + '<span>' + data.hero[lang][2] + '</span>'
    $('.actor.woman').setAttribute('aria-label', tr('拍一张照片', 'Take a photo'))
    ;['jian', 'small', 'orange', 'bird'].forEach((s, i) =>
      $('.actor.' + s).setAttribute(
        'aria-label',
        (lang
          ? ['Jianzhou cat', 'Calico kitten', 'Orange tabby', 'Blackbird']
          : ['简州猫', '三花猫', '橘猫', '乌鸫'])[i],
      ),
    )
    rail.innerHTML = keys
      .map(
        (k, i) =>
          '<button data-section="' + i + '"><small>0' + i + '</small><b>' + name(k) + '</b><i></i></button>',
      )
      .join('')
    $('#direct').setAttribute('aria-label', tr('平面阅读入口', 'Reading shortcuts'))
    rail.setAttribute('aria-label', tr('跳到章节', 'Jump to section'))
    if (loaded) build()
    contact(-1)
    needs = true
  }
  function contact(previous) {
    if (previous === active) return
    Array.from(rail.children).forEach((n, i) => {
      n.classList.toggle('active', active === i)
      n.setAttribute('aria-current', active === i ? 'step' : 'false')
    })
    read.dataset.top = active ? 'no' : 'yes'
    read.querySelector('span').textContent = active
      ? tr('展开', 'Open') + ' ' + name(keys[active])
      : tr('平面浏览', 'Flat view')
    cue.innerHTML =
      '<span>' +
      (active === 6 ? '↑' : '↓') +
      '</span> ' +
      (active === 6
        ? tr('回到顶部', 'Back to top')
        : active
          ? name(keys[active + 1])
          : tr('滚动浏览', 'Scroll'))
  }
  function jump(i) {
    setHover(null)
    goal =
      i === 6
        ? max
        : i === 0
          ? 0
          : clamp(doc.chapters[i - 1].top + initial - curves(tall ? 0.125 : 0.205), 0, max)
    if (reduce.matches) offset = goal
    needs = true
  }
  read.onclick = () => go(keys[active || 1])
  cue.onclick = () => jump((active + 1) % 7)
  rail.onclick = (e) => {
    const item = e.target.closest('button')
    if (item) jump(Number(item.dataset.section))
  }
  let timer
  function pose(el) {
    const who = el.classList.contains('woman')
    const woman = $('.woman')
    woman.classList.remove('flash')
    void woman.offsetHeight
    woman.classList.add('flash')
    if (!reduce.matches) {
      anim(
        el.querySelector('img'),
        [
          { transform: 'none' },
          { transform: who ? 'rotate(-6deg) scale(1.12)' : 'translateY(-29%) rotate(11deg)' },
          { transform: 'none' },
        ],
        580,
      )
      anim(intro.querySelector('.shadow'), [{ backgroundColor: '#fffc' }, { backgroundColor: '#fff0' }], 520)
    }
    clearTimeout(timer)
    $('.signe strong').textContent = who ? tr('咔嚓！', 'Click!') : el.getAttribute('aria-label')
    timer = setTimeout(() => ($('.signe strong').textContent = data.hero[lang][0]), 1050)
  }
  intro.querySelectorAll('.actor').forEach((b) => (b.onclick = () => pose(b)))
  function setHover(n) {
    if (n === hot) return
    hot = n
    for (let [id, v] of pool) if (id !== hot?.id) v.pause()
    el.style.cursor = n ? 'pointer' : 'default'
    needs = true
  }
  function locate(e) {
    if (!mapping || e.target.closest('#intro,#rail,button,a')) return null
    const t = e.clientY / h,
      x = ((e.clientX / w - 0.5) / mapping.sw(t) + 0.5) * width,
      y = mapping.sy(t)
    return doc.hits.find((r) => y >= r.y && y <= r.y + r.h && x >= r.x && x <= r.x + r.w) || null
  }
  function scrollToDelta(d) {
    if (hot) setHover(null)
    goal = clamp(goal + d, 0, max)
    if (reduce.matches) offset = goal
    needs = true
  }
  window.addEventListener(
    'wheel',
    (e) => {
      if (!isHome || $('dialog[open]') || e.ctrlKey) return
      e.preventDefault()
      scrollToDelta(((e.deltaY * (e.deltaMode === 1 ? 26 : 1) * width) / w) * (tall ? 0.98 : 1.69))
    },
    { passive: false },
  )
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button,a') || e.button) return
    moved = false
    press = { x: e.clientX, y: e.clientY, t: e.timeStamp, id: e.pointerId }
    dragSpeed = 0
    el.setPointerCapture(e.pointerId)
  })
  window.addEventListener('pointermove', (e) => {
    if (!isHome || $('dialog[open]')) return
    cursor.x = e.clientX / w - 0.5
    cursor.y = e.clientY / h - 0.5
    if (press && press.id === e.pointerId) {
      if (e.pointerType === 'touch') e.preventDefault()
      const d = press.y - e.clientY,
        dt = Math.max(8, e.timeStamp - press.t)
      if (!moved && Math.abs(d) < 4) return
      moved = true
      dragSpeed = d / dt
      scrollToDelta(((d * width) / w) * (tall ? 1.13 : 1.9))
      offset = goal
      press.y = e.clientY
      press.t = e.timeStamp
      setHover(null)
    } else if (e.pointerType !== 'touch') setHover(locate(e))
  })
  el.onpointerleave = () => setHover(null)
  $('#direct').onclick = (e) => {
    if (e.target.getAttribute('href') === '#home') {
      e.preventDefault()
      go('home')
    }
  }
  el.onpointerup = (e) => {
    if (!press) return
    if (moved && e.timeStamp - press.t < 86 && !reduce.matches)
      scrollToDelta((clamp(dragSpeed, -3, 3) * 135 * width) / w)
    else if (!moved) {
      const k = locate(e)
      if (k?.url) {
        if (k.url.startsWith('https:')) window.open(k.url, '_blank', 'noopener')
        else location.href = k.url
      } else if (k) go(k.id)
    }
    press = null
  }
  el.onpointercancel = () => (press = null)
  window.addEventListener('keydown', (e) => {
    if (!isHome || $('dialog[open]') || e.target.matches('input,textarea') || e.metaKey || e.ctrlKey) return
    if (e.key === ' ' && e.target.matches('button,a')) return
    let key = e.key
    if (key === 'Home') jump(0)
    else if (key === 'End') jump(6)
    else if (key === 'ArrowRight') jump(Math.min(6, active + 1))
    else if (key === 'ArrowLeft') jump(Math.max(0, active - 1))
    else if (['PageDown', 'PageUp', ' ', 'ArrowDown', 'ArrowUp'].includes(key))
      scrollToDelta((key.endsWith('Up') || e.shiftKey ? -1 : 1) * (key.startsWith('Arrow') ? 117 : curves(0.5)))
    else return
    e.preventDefault()
  })
  function stroke(g, pts, color, weight = 1) {
    g.beginPath()
    g.moveTo(...pts[0])
    for (let i = 1; i < pts.length; i++) g.lineTo(...pts[i])
    g.strokeStyle = color
    g.lineWidth = weight
    g.stroke()
  }
  function canvasGrid(m, ms) {
    const g = bg,
      px = parallax.x * w * 0.017,
      py = parallax.y * h * 0.011
    g.clearRect(0, 0, w, h)
    g.lineWidth = 0.72
    g.strokeStyle = night ? '#ffffff28' : '#11182422'
    g.beginPath()
    for (let k = -90; k <= 90; k++) {
      g.moveTo(w * 0.5 + k * 13 + px, 0)
      g.lineTo(w * 0.5 + k * 62 + px * 2, h)
    }
    for (let i = 0; i < 66; i++) {
      const q = (i - ((offset / 41) % 1)) / 64,
        t = q * 0.25 + q * q * 0.75
      g.moveTo(0, h * t + py)
      g.lineTo(w, h * t + py)
    }
    g.stroke()
    g.strokeStyle = night ? '#ffffff38' : '#26222532'
    g.lineWidth = 1.5
    for (let k of [-1, 1]) {
      g.beginPath()
      g.moveTo(w * (0.5 + 0.347 * k), 0)
      g.bezierCurveTo(
        w * (0.5 + 0.35 * k),
        h * 0.16,
        w * (0.5 + k * 0.47),
        h * 0.46,
        w * (0.5 + 0.72 * k),
        h * 0.62,
      )
      g.stroke()
    }
    if (!tall) {
      for (let u = Math.ceil(m.sy(0) / 50) * 50; u < m.sy(1); u += 50) {
        let t = m.project(u),
          y = t * h,
          ww = m.sw(t) * w
        if (ww > w * 0.95 || y < 75) continue
        for (let d of [-1, 1]) {
          let x = (w + d * ww) / 2
          stroke(
            g,
            [
              [x, y],
              [x + d * (u % 250 ? 6 : 16), y],
            ],
            night ? '#fff6' : '#15151588',
            0.85,
          )
          if (u % 250 === 0 && !(d === -1 && x < w * 0.185)) {
            g.textAlign = d === 1 ? 'left' : 'right'
            g.font = '600 ' + Math.max(12, w * 0.0096) + 'px Consolas,monospace'
            g.fillStyle = night ? '#ffffff82' : '#28261691'
            g.fillText(String(Math.abs(u)), x + d * 19, y + 4)
          }
        }
      }
    }
  }
  function HUD(m, ms) {
    const g = fx,
      fg = night ? '#fffc' : '#16171bc9',
      ink = night ? '#fffdf9' : '#101312'
    g.clearRect(0, 0, w, h)
    for (let item of doc.chapters) {
      if (item.title < m.sy(0) || item.top > m.sy(1)) continue
      const [x, y] = m.xy(item.pad, item.title),
        t = y / h,
        sw = m.sw(t) * w
      const size = Math.min(w * (tall ? 0.119 : 0.082), sw * (tall ? 0.139 : 0.093))
      g.save()
      if (item.title > m.sy(1)) g.globalAlpha = 0
      g.translate(x, y)
      g.transform(1, 0, 0.08 - 0.19 * t, 0.65 + 0.46 * t, 0, 0)
      g.font = '900 ' + size + 'px Arial,sans-serif'
      g.textBaseline = 'middle'
      const depth = Math.max(2, Math.ceil(size * 0.114))
      for (let j = depth; j >= 0; j--) {
        g.fillStyle = j ? (night ? (j % 2 ? '#919491' : '#8a8e8d') : '#888682') : ink
        g.fillText(item.heading, j * 0.43, j, sw * (tall ? 0.86 : 0.77))
      }
      g.restore()
      const [x1, y1] = m.xy(width * 0.75, item.top + 4)
      if (y1 > 5 && y1 < h - 1 && !tall) {
        for (let j = 0; j < 11; j++) {
          const a = (j * tau) / 11 + ms * 0.000075,
            dist = (0.52 + (j % 5) / 7) * sw * 0.137
          const x = x1 + Math.cos(a) * dist,
            y = y1 + Math.sin(a) * dist * 0.58
          stroke(
            g,
            [
              [x1, y1],
              [x, y],
            ],
            night ? '#fff4' : '#1223',
            0.85,
          )
          const icon = bank['toy-' + ((item.i + j) % 8)]
          if (j % 3 === 0 && icon?.naturalWidth) g.drawImage(icon, x - 13, y - 13, 26, 26)
          else {
            g.fillStyle = fg
            g.fillRect(x - 2, y - 2, 4, 4)
          }
        }
        g.fillStyle = ink
        g.fillRect(x1 - 6, y1 - 6, 12, 12)
        g.fillStyle = '#123391'
        g.font = '14px Consolas,monospace'
        g.fillRect(x1 + 16, y1 - 13, g.measureText(item.heading).width + 18, 26)
        g.fillStyle = '#fff'
        g.fillText(item.heading, x1 + 23, y1 + 5)
      }
    }
    const connect = []
    for (let [i, r] of doc.hits.entries()) {
      if (r.heading || r.y + r.h < m.sy(0) || r.y > m.sy(1)) continue
      const side = r.x > width / 2 || (r.w > width * 0.55 && i % 2 === 1) ? 1 : -1
      const [x, y] = m.xy(side > 0 ? r.x + r.w : r.x, r.y)
      if (y < 0.11 * h || y > h * 0.85 || x < 40 || x > w - 40) continue
      if (r === hot) {
        const path = []
        for (let j = 0; j <= 14; j++) path.push(m.xy(r.x, r.y + (r.h * j) / 14))
        for (let j = 14; j >= 0; j--) path.push(m.xy(r.x + r.w, r.y + (r.h * j) / 14))
        path.push(path[0])
        stroke(g, path, ink, 2.3)
      }
      if (r.id !== 'home' && r.x <= width / 2) connect.push(m.xy(r.x + 24, r.y + 24))
      if (
        tall ||
        r.id === 'home' ||
        (r.id === 'contact' && (!r.url || r.label === 'GitHub')) ||
        y < h * 0.214 ||
        (side === -1 && x < w * 0.26 && y < h * 0.75 && y > h * 0.28)
      )
        continue
      const elbow = x + side * 31,
        tx = elbow + side * 12,
        ty = y - 25
      if ((side > 0 ? w - tx : tx) < 78) continue
      g.textAlign = side > 0 ? 'left' : 'right'
      g.font = 'bold ' + clamp(w * 0.014, 15, 28) + 'px Arial,"Microsoft YaHei"'
      let n = r.id === 'adapter' ? 'π0.5 × LIBERO' : r.id === 'photos' ? r.label : name(r.id),
        tw = Math.min(g.measureText(n).width + 6, (side > 0 ? w - tx : tx) - 20)
      if (tw < 40 || tw < g.measureText(n).width * 0.69) {
        g.textAlign = 'left'
        continue
      }
      g.fillStyle = ink
      g.save()
      g.shadowColor = night ? '#000' : '#fff'
      g.shadowBlur = 5
      g.fillText(n, tx, ty - 7, tw)
      g.restore()
      stroke(
        g,
        [
          [x, y],
          [elbow, ty],
          [tx + side * tw, ty],
        ],
        fg,
        1.1,
      )
      g.beginPath()
      g.arc(x, y, 3, 0, tau)
      g.fill()
      g.textAlign = 'left'
    }
    if (!tall && active) {
      const rect = rail.children[active].querySelector('i').getBoundingClientRect(),
        sx = rect.x + 3,
        sy = rect.y + 3
      for (let [x, y] of connect.slice(0, 4)) {
        g.beginPath()
        g.moveTo(sx, sy)
        g.bezierCurveTo(sx + 105, sy, x - 143, y, x, y)
        g.strokeStyle = fg
        g.lineWidth = 1
        g.stroke()
        g.fillStyle = ink
        g.beginPath()
        g.arc(x, y, 3, 0, tau)
        g.fill()
      }
    }
  }
  function render(now) {
    const m = mapping
    let dt = clamp((now - prev) / 1000, 0, 0.05)
    prev = now
    if (!isHome || document.hidden || $('dialog[open]')) return
    if (Math.abs(goal - offset) < 0.19) offset = goal
    if (!needs && offset === goal && (reduce.matches || now - prevTick < (active ? 14 : 23))) return
    prevTick = now
    needs = false
    offset += (goal - offset) * (1 - Math.exp(-dt * 9.7))
    if (reduce.matches) offset = goal
    parallax.x += (cursor.x - parallax.x) * 0.1
    parallax.y += (cursor.y - parallax.y) * 0.1
    if (reduce.matches) parallax.x = parallax.y = 0
    const ms = reduce.matches ? 0 : now
    m.p[0] = offset - initial
    m.scroll = offset
    open = clamp(1 - offset / initial)
    m.f = tall
      ? [0.82, 0.13, 0.2 - 0.14 * open]
      : [0.36, 0.21, 0.99 - open * (0.51 - Math.min(0.19, Math.max(0, w / h - 1.72) * 0.216))]
    const former = active
    active = 0
    for (let section of doc.chapters) if (section.top < m.sy(tall ? 0.402 : 0.47)) active = section.i
    contact(former)
    const bottom = m.project(0),
      visible = m.sy(0) < 0
    if (visible) {
      const ih = h * m.base - m.header - 4,
        ww = m.sw(bottom) * w
      intro.style.width = ww + 'px'
      intro.style.height = ih + 'px'
      intro.style.top = bottom * h - ih + 0.23 + 'px'
      const depth = Math.max(1 + (1 - open) * 0.066, ww / (ih * 2.91))
      const transform =
        'translateX(calc(-50% + ' + (0.036 * depth + parallax.x * 0.02) * ih + 'px)) scale(' + depth + ')'
      vid.style.transform = poster.style.transform = transform
      $('.signe').style.transform =
        'translate(-50%, ' +
        ih * (0.302 - 0.5) * (depth - 1) +
        'px) translateX(' +
        parallax.x * ih * 0.02 +
        'px)'
      for (let [i, x] of [...intro.querySelectorAll('.actor')].entries())
        x.style.transform =
          'translate(calc(-50% + ' +
          parallax.x * (i === 0 ? 28 : 17) +
          'px),' +
          (parallax.y * 4 - (depth - 1) * ih * (i === 4 ? 0.15 : -0.058)) +
          'px)'
      if ((!wasVisible || !vid.played.length) && !reduce.matches && vid.paused) vid.play().catch(() => {})
    } else if (wasVisible) vid.pause()
    intro.hidden = !visible
    wasVisible = visible
    const hit = hot
    const display = hit && hit.y + hit.h > m.sy(0) && hit.y < m.sy(1) ? video(hit) : null
    canvasGrid(m, ms)
    engine.draw(m, ms, parallax, display)
    HUD(m, ms)
  }
  function tick(t) {
    render(t)
    raf = requestAnimationFrame(tick)
  }
  setup()
  refresh()
  loaded = true
  if (!complete) {
    // Preserve the active chapter, links, focus and pointer state while refreshing only the textures.
    const paintImages = () => {
      const fresh = sheets(bank, tall)
      doc.specs = fresh.specs
      engine.change(doc.specs)
      needs = true
    }
    const slowRefresh = setTimeout(paintImages, 1400)
    pictures.then(() => {
      clearTimeout(slowRefresh)
      paintImages()
    })
  }
  render(performance.now())
  raf = requestAnimationFrame(tick)
  window.addEventListener('resize', () => {
    clearTimeout(wasTime)
    wasTime = setTimeout(setup, 85)
  })
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) vid.pause()
    else {
      wasVisible = false
      needs = true
    }
  })
  return {
    refresh,
    reset: () => jump(0),
    route(id, from, init) {
      isHome = id === 'home'
      el.inert = !isHome
      if (!isHome) {
        setHover(null)
        vid.pause()
        wasVisible = false
        press = null
      } else {
        needs = true
        wasVisible = false
      }
    },
  }
}
