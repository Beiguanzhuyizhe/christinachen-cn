import {
  data,
  $,
  lang,
  night,
  reduce,
  tr,
  keys,
  name,
  rich,
  clean,
  media,
  movies,
  icons,
  $img,
  clamp,
} from '../shared.js'
import gallery from '../photos.js'
export const colors = ['#0b0c0e', '#05492e', '#723008', '#1a3388', '#5a214d', '#3c3679', '#17181c']
export const pastels = ['#faf8f3', '#a8dfbd', '#f0b985', '#a6c4fa', '#ebb4d8', '#bcb3f1', '#ecda9f']
export const width = 1400
const palette = () => (night ? colors : pastels)
const eng = ['Home', 'Projects', 'Research', 'Photography', 'Games', 'About', 'Contact']
const font = 'Arial,"HarmonyOS Sans SC","Microsoft Yahei",sans-serif'
const mono = 'Consolas,monospace'
const singles = gallery.filter((g) => g.images.length === 1).slice(0, 2)
const sequence = gallery.find((g) => g.images.length > 1)
const previews = [...singles.map((g) => g.images[0]), ...(sequence?.images.slice(0, 3) || [])]
export async function images() {
  const bank = {}
  let all = [
    ...movies,
    'mohan',
    'blackbird',
    'night',
    'day',
    'toy-0',
    'toy-1',
    'toy-2',
    'toy-3',
    'toy-4',
    'toy-5',
    'toy-6',
    'toy-7',
  ]
  await Promise.all(
    all.map(async (id) => {
      let a = $img(media(id))
      bank[id] = a
      await a.decode().catch(() => {})
    }),
  )
  await Promise.all(
    previews.map(async (f, i) => {
      let img = $img(f.thumb || f.src)
      await img.decode().catch(() => {})
      bank['image' + i] = img
    }),
  )
  const sim = $img('/media/sim-rgb.png')
  await sim.decode().catch(() => {})
  bank.sim = sim
  return bank
}
export function sheets(bank, mobile) {
  const specs = [],
    hits = [],
    chapters = []
  const quality = mobile ? Math.min(1.0, 4080 / 5658) : (navigator.deviceMemory ?? 8) >= 6 ? 1.32 : 1
  let top = 0
  const fg = night ? '#fffdf5' : '#151619',
    weak = night ? '#ffffffaa' : '#0c1a27b0',
    rule = night ? '#fff9' : '#0c1a2790'
  const pad = mobile ? 84 : 151,
    full = width - 2 * pad
  let H, c
  function line(x, y, xx, yy, color = rule) {
    c.strokeStyle = color
    c.beginPath()
    c.moveTo(x, y)
    c.lineTo(xx, yy)
    c.stroke()
  }
  function text(s, x, y, size, w, weight = 500, clr = fg, f = font) {
    c.font = weight + ' ' + size + 'px ' + f
    c.fillStyle = clr
    c.fillText(s, x, y, w)
  }
  function wrap(s, x, y, size, w, limit = 3, weight = 500) {
    c.font = weight + ' ' + size + 'px ' + font
    c.fillStyle = fg
    const words = lang ? s.split(' ') : [...s]
    let l = '',
      n = 1
    for (let word of words) {
      let next = l + (lang && l ? ' ' : '') + word
      if (l && c.measureText(next).width > w) {
        if (n === limit) {
          c.fillText(l + '…', x, y, w)
          return
        }
        c.fillText(l, x, y)
        l = word
        y += size * 1.29
        n++
      } else l = next
    }
    if (l) c.fillText(l, x, y, w)
  }
  function box(x, y, w, h, fill = night ? '#ffffff0a' : '#ffffff20', r = 0, border = rule) {
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    if (fill) {
      c.fillStyle = fill
      c.fill()
    }
    if (border) {
      c.strokeStyle = border
      c.stroke()
    }
  }
  function pic(id, x, y, w, h, mode = 'cover', r = 0) {
    const img = bank[id]
    if (!img?.naturalWidth) return
    let k = Math[mode === 'cover' ? 'max' : 'min'](w / img.width, h / img.height)
    c.save()
    c.beginPath()
    c.roundRect(x, y, w, h, r)
    c.clip()
    c.drawImage(img, x + (w - img.width * k) / 2, y + (h - img.height * k) / 2, img.width * k, img.height * k)
    c.restore()
  }
  function start(i, h) {
    H = h
    const img = document.createElement('canvas')
    const ratio = Math.min(quality, 4084 / h)
    img.width = Math.ceil(width * ratio)
    img.height = Math.ceil(h * ratio)
    c = img.getContext('2d', { alpha: false })
    c.scale(img.width / width, img.height / h)
    c.lineWidth = 1.6
    c.fillStyle = palette()[i]
    c.fillRect(0, 0, width, h)
    const spec = { img, top, h, i, bottom: top + h, ratio: img.height / h }
    specs.push(spec)
    const chapter = { top, i, h, heading: eng[i], title: top + (mobile ? 253 : 201), pad }
    chapters.push(chapter)
    line(0, 1, width, 1)
    text('0' + i + '   /   06', pad, 70, mobile ? 37 : 21, 320, 500, weak, mono)
    const b = lang ? 'Explore   ↗' : name(keys[i]) + '    ↗'
    c.textAlign = 'right'
    text(b, width - pad, 70, mobile ? 44 : 25, 390, 650)
    c.textAlign = 'left'
    hits.push({ id: keys[i], x: pad, y: top + 15, w: full, h: mobile ? 338 : 259, heading: true })
  }
  function card(id, x, y, w, h, title, copy, img, stack, compact = false) {
    box(x, y, w, h)
    let m = mobile ? 41 : 29
    const hit = { id, x, y: top + y, w, h }
    hits.push(hit)
    const column = compact || mobile
    const max = column ? w - m * 2 : w * 0.407
    text(title, x + m, y + (mobile ? 95 : 61), mobile ? 63 : 39, max, 730)
    if (!compact) wrap(copy, x + m, y + (mobile ? 169 : 119), mobile ? 43 : 25, max, mobile ? 3 : 5, 500)
    const ix = column ? x + m : x + w * 0.479,
      iy = y + (column ? (mobile ? 325 : 91) : m)
    const iw = w - (ix - x) - m,
      ih = h - (iy - y) - (column ? (mobile ? 110 : 76) : m)
    if (img === 'flow') {
      for (let j = 0; j < 3; j++) {
        const dx = ix + (iw * j) / 3,
          dy = iy + ih * 0.24
        box(dx, dy, iw * 0.284, ih * 0.57, '#051c24c4', 9)
        text(
          ['YAML', 'UI · API', 'TEST'][j],
          dx + iw * 0.023,
          dy + ih * 0.32,
          mobile ? 41 : 24,
          iw * 0.24,
          600,
          '#d6fba4',
          mono,
        )
        if (j < 2) line(dx + iw * 0.284, dy + ih * 0.28, dx + iw / 3, dy + ih * 0.28)
      }
    } else if (img === 'chart') {
      box(ix, iy, iw, ih, '#101a32', 16, '')
      text('π0.5   /   LIBERO', ix + 0.07 * iw, iy + 0.19 * ih, iw * 0.049, iw * 0.9, 500, '#d8e3ff', mono)
      ;['96.85%', '96.50%'].forEach((s, j) => {
        let ty = iy + ih * (0.44 + 0.29 * j),
          color = ['#8bc8ff', '#ff9167'][j]
        text(s, ix + 0.07 * iw, ty, iw * 0.084, 0.44 * iw, 700, color)
        box(ix + iw * 0.41, ty - ih * 0.081, iw * (0.5 - j * 0.003), ih * 0.074, color, 0, '')
      })
    } else if (img === 'eyes') {
      box(ix, iy, iw, ih, '#151016', 17, '')
      for (let j = 0; j < 16; j++) {
        let px = ix + (0.17 + Math.sin(j * 13) * 0.13 + j * 0.046) * iw,
          py = iy + (0.49 + 0.28 * Math.cos(j * 3.49)) * ih
        let f = c.createRadialGradient(px, py, 0, px, py, ih * 0.23)
        f.addColorStop(0, '#fee278b0')
        f.addColorStop(0.42, '#f2466080')
        f.addColorStop(1, '#cb529000')
        box(px - ih * 0.23, py - ih * 0.23, ih * 0.46, ih * 0.46, f, 0, '')
      }
      text(
        tr('注视点示意', 'Gaze illustration'),
        ix + 18,
        iy + ih - 14,
        mobile ? 34 : 17,
        iw * 0.8,
        500,
        '#fff',
      )
    } else if (img === 'about') {
      pic(night ? 'night' : 'day', ix, iy, iw, ih, 'cover', 12)
      pic('mohan', ix + iw * 0.55, iy + ih * 0.32, iw * 0.4, ih * 0.68, 'contain')
    } else {
      pic(img, ix, iy, iw, ih, 'cover', 13)
      if (movies.includes(id)) hit.film = { x: ix, y: iy, w: iw, h: ih }
    }
    c.fillStyle = fg
    text(stack || '↗', x + m, y + h - (mobile ? 39 : 28), mobile ? 36 : 19, max, 500, weak, mono)
    if (column) text('↗', x + w - m - (mobile ? 45 : 28), y + h - (mobile ? 39 : 28), mobile ? 49 : 27, 66, 700)
    if (!column) {
      const label = tr('展开阅读  ↗', 'Read more   ↗')
      box(x + m, y + h - 106, lang ? 171 : 142, 41, night ? '#0004' : '#fff5', 23, '')
      text(label, x + m + 17, y + h - 78, 21, max, 600)
    }
  }
  const lead = mobile ? 408 : 338,
    gap = mobile ? 44 : 18,
    row = mobile ? 977 : 390,
    half = (full - gap) / 2
  start(1, lead + (mobile ? 5 : 3) * (row + gap) + (mobile ? 145 : 575))
  const ps = data.projects
  let y = lead
  ps.forEach((p, i) => {
    const compact = !mobile && (i === 1 || i === 2)
    card(
      p.id,
      pad + (i === 2 && !mobile ? half + gap : 0),
      y,
      compact ? half : full,
      compact ? 447 : row,
      name(p.id),
      clean(p.content[lang][0]),
      p.id === 'sushi' ? 'flow' : p.id,
      p.stack.slice(0, 3).join(' · '),
      compact,
    )
    if (mobile || i !== 1) y += (compact ? 447 : row) + gap
  })
  top += H
  start(2, lead + (mobile ? 3 : 2) * (row + gap) + (mobile ? 117 : 231))
  const study = data.research
  const picks = [study[1], study[2], study[3]]
  picks.forEach((p, i) => {
    const small = i > 0 && !mobile
    card(
      p.id,
      pad + (small && i === 2 ? half + gap : 0),
      lead + (small ? 1 : i) * (row + gap),
      small ? half : full,
      small ? 448 : row,
      [tr('游戏数据与 π0.5', 'Zelda × π0.5'), name('gaze'), name('airsim')][i],
      clean(p.content[lang][0]),
      ['chart', 'eyes', 'sim'][i],
      ['Adapter · LIBERO', 'PICO 4 Pro · System 0', 'Unreal Engine · AirSim'][i],
      small,
    )
  })
  top += H
  const n = singles.length
  const singleWidth = mobile || n < 2 ? full : half
  const singleHeight = (singleWidth - 36) / 1.5 + (mobile ? 126 : 94)
  const singleRows = mobile ? n : 1
  const seriesY = lead + singleRows * (singleHeight + gap)
  const frames = Math.min(3, sequence?.images.length || 0)
  const stripGap = mobile ? 18 : 12
  const frameWidth = (full - 36 - stripGap * (frames - 1)) / Math.max(1, frames)
  const seriesHeight = frames ? frameWidth / 1.5 + (mobile ? 136 : 97) : 0
  const endPhotos = seriesY + seriesHeight
  start(3, endPhotos + (mobile ? 310 : 213))
  function caption(g, x, y, w) {
    const count = g.images.length
    const type = count > 1 ? tr('组图', 'Series') + '  ·  ' + count : tr('单张', 'Single')
    const credit = g.sample ? tr('样张', 'Sample') + '   /   ' : ''
    text(
      credit + g.title[lang] + '    /    ' + type,
      x + 24,
      y - (mobile ? 37 : 26),
      mobile ? 42 : 23,
      w - 48,
      600,
    )
  }
  singles.forEach((g, i) => {
    const x = pad + (mobile ? 0 : i * (half + gap)),
      y = lead + (mobile ? i * (singleHeight + gap) : 0)
    box(x, y, singleWidth, singleHeight)
    pic('image' + i, x + 18, y + 18, singleWidth - 36, (singleWidth - 36) / 1.5, 'contain')
    caption(g, x, y + singleHeight, singleWidth)
    hits.push({ id: 'photos', label: g.title[lang], x, y: top + y, w: singleWidth, h: singleHeight })
  })
  if (frames) {
    box(pad, seriesY, full, seriesHeight)
    for (let i = 0; i < frames; i++)
      pic(
        'image' + (n + i),
        pad + 18 + i * (frameWidth + stripGap),
        seriesY + 18,
        frameWidth,
        frameWidth / 1.5,
        'contain',
      )
    caption(sequence, pad, seriesY + seriesHeight, full)
    hits.push({ id: 'photos', label: sequence.title[lang], x: pad, y: top + seriesY, w: full, h: seriesHeight })
  }
  wrap(data.photo[lang], pad, endPhotos + (mobile ? 120 : 88), mobile ? 43 : 25, full, 2)
  top += H
  start(4, lead + (mobile ? 1250 : 664))
  card(
    'games',
    pad,
    lead,
    full,
    mobile ? 1050 : 513,
    data.game.name[lang],
    clean(data.game.content[lang][0]),
    'games',
    tr('2026  光子游戏大赛高校赛道金奖', '2026  Photon Game Competition · Gold'),
  )
  top += H
  start(5, lead + (mobile ? 1220 : 589))
  card(
    'about',
    pad,
    lead,
    full,
    mobile ? 1065 : 437,
    tr('陈墨涵  Mohan Chen', 'Mohan Chen'),
    data.about[lang][0],
    'about',
    'SJTU   /   MVIG-RHOS',
  )
  top += H
  start(6, lead + (mobile ? 1670 : 2240))
  text(data.hello[lang], pad, lead + 61, mobile ? 43 : 31, full)
  text(data.email, pad, lead + 221, mobile ? 102 : 94, full, 700)
  line(pad, lead + 263, width - pad, lead + 263)
  text('GitHub     ↗', pad, lead + 374, mobile ? 55 : 39, full)
  pic('blackbird', width - pad - 226, lead + 255, 221, 202, 'contain')
  hits.push({
    id: 'contact',
    url: 'mailto:' + data.email,
    label: data.email,
    x: pad,
    y: top + lead + 98,
    w: full,
    h: 172,
  })
  hits.push({
    id: 'contact',
    url: data.github,
    label: 'GitHub',
    x: pad,
    y: top + lead + 273,
    w: full * 0.64,
    h: 158,
  })
  hits.push({
    id: 'contact',
    label: name('contact'),
    x: pad + full * 0.68,
    y: top + lead + 265,
    w: full * 0.32,
    h: 219,
  })
  line(pad, lead + 500, width - pad, lead + 500)
  text('© Mohan Chen', pad, lead + 574, mobile ? 43 : 25, full * 0.47, 550, weak, mono)
  c.textAlign = 'right'
  text(tr('回到顶部   ↑', 'Back to top   ↑'), width - pad, lead + 574, mobile ? 42 : 25, full * 0.5, 550, fg)
  hits.push({ id: 'home', label: tr('回到顶部', 'Back to top'), x: pad, y: top + lead + 502, w: full, h: 133 })
  c.textAlign = 'left'
  c.lineWidth = 1.1
  const cx = width * 0.5,
    cy = lead + 930
  for (let r of [55, 79, 157, 189, 236]) {
    c.beginPath()
    c.ellipse(cx, cy, r, r, 0, 0, Math.PI * 2)
    c.strokeStyle = rule
    c.stroke()
  }
  for (let j = 0; j < 72; j++) {
    const a = (Math.PI * j) / 36,
      v = j % 6 ? 176 : 161
    line(cx + v * Math.cos(a), cy + v * Math.sin(a), cx + 188 * Math.cos(a), cy + 188 * Math.sin(a))
  }
  for (let s of [-1, 1]) {
    line(cx + s * 42, cy, cx + s * width * 0.5, cy)
    line(cx, cy + s * 42, cx, cy + s * 275)
  }
  text('M   /   C', cx - 44, cy + 8, 17, 87, 500, weak, mono)
  return { specs, hits, chapters }
}
