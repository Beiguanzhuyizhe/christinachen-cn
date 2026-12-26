import {
  data,
  $,
  htmlText,
  edition,
  lang,
  night,
  reduce,
  tr,
  keys,
  name,
  group,
  rich,
  clean,
  media,
  movies,
  icons,
  anim,
  clamp,
} from './shared.js'
import gallery from './photos.js'
const num = (i) => String(i).padStart(2, '0')
const detail = (lines, classes = '') =>
  lines
    .map((line) =>
      line.startsWith('- ')
        ? '<ul>' +
          line
            .split('\n')
            .map((x) => '<li>' + rich(x.slice(2)) + '</li>')
            .join('') +
          '</ul>'
        : '<p class="' + classes + '">' + rich(line) + '</p>',
    )
    .join('')
const link = (url, text) =>
  '<a class="cta" href="' +
  url +
  '" ' +
  (url.startsWith('https:') ? 'target="_blank" rel="noopener"' : '') +
  '>' +
  text +
  '<span>↗</span></a>'
const stack = (p) => '<div class="stack">' + p.stack.join('　·　') + '</div>'
const thumb = (id, alt = '', cls = '') => '<img class="' + cls + '" alt="' + alt + '" src="' + media(id) + '">'
const toy = (id, cls = '') => thumb('toy-' + (icons.indexOf(id) < 0 ? 6 : icons.indexOf(id)), '', cls)
const next = (id, pre = tr('下一项', 'Next')) =>
  '<a class="next" href="#' +
  id +
  '"><small>' +
  pre +
  '</small><strong>' +
  name(id) +
  '</strong><span>↗</span></a>'
function intro(id, desc = '') {
  return (
    '<div class="intro"><div class="kicker">' +
    num(keys.indexOf(id)) +
    ' / 06</div><h1>' +
    name(id) +
    '</h1>' +
    (desc ? '<p>' + desc + '</p>' : '') +
    '</div>'
  )
}
function video(id) {
  const t = tr('操作演示', 'Walkthrough')
  return `<figure class="player" data-player="${id}">
  <div class="screen"><video loop muted playsinline preload="metadata" poster="${media(id)}" src="/media/${id}.mp4" aria-label="${name(id)} · ${t}"></video><button class="bigplay" aria-label="${tr('切换播放', 'Toggle playback')}"></button></div>
  <figcaption><button data-play></button><button data-replay aria-label="${tr('重播', 'Replay')}">↺</button><input type="range" min="0" max="1000" value="0" aria-label="${tr('进度', 'Seek')}"><time>00:00</time><button data-full aria-label="${tr('全屏', 'Fullscreen')}">⛶</button></figcaption></figure>`
}
function projects() {
  return (
    intro('projects') +
    `<div class="rows">${data.projects.map((p, i) => `<a class="item" href="#${p.id}"><span class="ix">${num(i + 1)}</span>${p.id === 'sushi' ? '<span class="yaml">YAML <b>→</b> APP</span>' : thumb(p.id)}<div><h2>${name(p.id)}</h2>${stack(p)}</div><span>↗</span></a>`).join('')}</div>` +
    next('research')
  )
}
function pipeline() {
  const steps = lang
    ? ['Requirements', 'Group by journey', 'Build in order', 'Acceptance tests', 'Regression']
    : ['需求文档', '场景规划', '按依赖开发', '逐条验收', '全量回归']
  return `<figure class="sushi"><div> SUSHI <b> / </b> ${tr('需求编译', 'Requirements agent')}</div><ol>${steps.map((s, i) => `<li style="--i:${i}"><span>${num(i + 1)}</span><strong>${s}</strong><code>${['YAML', 'A → B + C', 'UI · API · DB', 'Playwright', 'A ✓ B ✓ C ✓'][i]}</code></li>`).join('')}</ol><figcaption>${tr('流程示意', 'Workflow diagram')}</figcaption></figure>`
}
function project(id) {
  const i = data.projects.findIndex((p) => p.id === id),
    p = data.projects[i],
    lines = p.content[lang]
  return `<div class="case">${id === 'sushi' ? pipeline() : video(id)}
 <div class="caseTitle">${icons.includes(id) && edition === 'b' ? toy(id) : ''}<div><div class="kicker">${p.subject?.[lang] || (id === 'reveal' ? tr('协作项目', 'Team project') : tr('个人项目', 'Personal project'))}  /  ${num(i + 1)}</div><h1>${name(id)}</h1></div></div>
 <div class="lead">${rich(lines[0])}</div>${stack(p)}
 <div class="story">${detail(lines.slice(1))}${p.code ? link(p.code, tr('查看源码', 'View code')) : ''}</div>
 ${next(data.projects[(i + 1) % 5].id)}<a href="#projects" class="textlink">← ${tr('全部项目', 'All projects')}</a></div>`
}
const stats = [
  ['Spatial', 495, 487],
  ['Object', 493, 495],
  ['Goal', 487, 490],
  ['LIBERO-10', 462, 458],
]
function chart() {
  return `<figure class="results"><div class="charthead"><span>LIBERO  /  π0.5</span><span>${tr('成功率', 'Success rate')}</span></div>
 <div class="metric"><span>96.85%</span><b>→</b><span>96.50%</span></div>
 <div class="legend"><span>${tr('原始策略', 'Baseline')}</span><span>+ Adapter</span></div>
 <div class="chart">${stats.map(([s, a, b]) => `<div><strong>${s}</strong><div>${[a, b].map((v, i) => `<div><i style="--n:${v / 5}%" title="${v}/500"></i><b>${(v / 5).toFixed(1)}%</b></div>`).join('')}</div></div>`).join('')}</div>
 <figcaption>${tr('每组 500 对试验 · 差值 −0.35 个百分点，95% 置信区间 [−1.25, +0.55]', '500 paired trials per suite · Δ −0.35 pp, 95% CI [−1.25, +0.55]')}</figcaption></figure>`
}
function sim() {
  return `<figure class="simulation"><div class="compare"><img src="/media/sim-depth.png" alt="${tr('仿真深度图', 'Simulated depth map')}"><img src="/media/sim-rgb.png" alt="${tr('仿真彩色图像', 'Simulated RGB frame')}"><span>RGB</span><span>${tr('深度', 'Depth')}</span><b>↔</b><input type="range" min="0" max="100" value="54" aria-label="${tr('对比彩色和深度图', 'Compare RGB and depth')}"></div><figcaption>AirSim　·　${tr('拖动分界线，对比同一场景的两种观测。', 'Drag to compare two views of the same scene.')}</figcaption></figure>`
}
function research(id) {
  const nav = data.research
    .map(
      (p, i) =>
        `<a class="${p.id === id ? 'current' : ''}" href="#${p.id}">${['01', '02', '03', '04'][i]}　${[tr('动作识别', 'Actions'), 'π0.5', tr('眼动', 'Gaze'), 'AirSim'][i]}</a>`,
    )
    .join('')
  return (
    intro('research') +
    '<nav class="subnav">' +
    nav +
    '</nav>' +
    data.research
      .map(
        (
          p,
          i,
        ) => `<article id="study-${p.id}" class="study"><div class="kicker">0${i + 1}　 /　0${data.research.length}</div><h2>${name(p.id)}</h2>
 ${i === 0 ? '<div class="keyframes" aria-hidden="true">' + ['A', 'W', 'D', '⇧', 'Space'].map((x, k) => '<kbd style="--i:' + k + '">' + x + '</kbd>').join('') + '</div>' : ''}
 ${detail(p.content[lang])}
 ${i === 1 ? chart() : i === 3 ? sim() : ''}
 </article>`,
      )
      .join('') +
    next('photos')
  )
}
function photos() {
  const entries = gallery.map((g, i) => {
    const series = g.images.length > 1
    const title = htmlText(g.title[lang])
    const count =
      (g.sample ? tr('AI 样张', 'AI sample') + '　' : '') +
      (series ? tr('组图', 'Series') + ' · ' + num(g.images.length) : tr('单张', 'Single'))
    const frame = (pic, j) => {
      const ratio = (pic.width || 3) / (pic.height || 2)
      const alt = htmlText(pic.alt[lang])
      const label = title + ' · ' + (series ? num(j + 1) + ' / ' + num(g.images.length) + ' · ' : '') + alt
      return `<button class="print" data-photo="${i}" data-frame="${j}" aria-label="${label}" style="--ratio:${ratio}"><img loading="lazy" decoding="async" src="${pic.thumb || pic.src}" alt="${alt}">${series ? '<small>' + num(j + 1) + '</small>' : ''}</button>`
    }
    return `<figure class="photo ${series ? 'series' : 'single'}"><div>${g.images.map(frame).join('')}</div><figcaption class="photoline"><strong>${title}</strong><span>${count}</span></figcaption></figure>`
  })
  return (
    intro('photos', data.photo[lang]) + '<div class="gallery">' + entries.join('') + '</div>' + next('games')
  )
}
function games() {
  const o = data.game
  return `<div class="case">${video('games')}<div class="caseTitle">${edition === 'b' ? toy('games') : ''}<div><div class="kicker">${o.award[lang]}</div><h1>${o.name[lang]}</h1></div></div><div class="story">${detail(o.content[lang])}<div class="moregames">${['veiled-domain', 'dusk-rush', 'goldfish-dream'].map((x) => '<img src="/games/media/' + x + '/images/cover.jpg" alt="">').join('')}</div><p>${rich(o.others[lang])}</p>${link('/games/', tr('看全部四款游戏', 'Explore all four games'))}</div>${next('about')}</div>`
}
function about() {
  const pic =
    edition === 'a'
      ? '<img class="city" src="' +
        media(night ? 'night' : 'day') +
        '" alt=""><img src="' +
        media('mohan') +
        '" alt="">'
      : '<div class="portrait"><span></span>' + toy('about') + '</div>'
  const credit =
    edition === 'a'
      ? '<footer class="credits">' +
        tr('题头像素画', 'Pixel art') +
        '　<a target="_blank" rel="noopener" href="https://twitter.com/waneella_">Waneella ↗</a>　<a target="_blank" rel="noopener" href="https://steamcommunity.com/sharedfiles/filedetails/?id=3000562427">Summer in the City ↗</a></footer>'
      : ''
  return `<div class="bio"><figure>${pic}</figure><article><div class="kicker">05 / ${name('about')}</div><h1>${tr('陈墨涵', 'Mohan Chen')}</h1>${detail(data.about[lang])}</article><aside><small>2024 — 2028</small><h3>${tr('上海交通大学', 'Shanghai Jiao Tong University')}</h3><strong>MVIG-RHOS</strong>${link('#contact', tr('联系我', 'Contact'))}${link(data.github, 'GitHub')}</aside></div>${credit}`
}
function contact() {
  const note =
    edition === 'b'
      ? '<form id="say" autocomplete="off"><input id="whisper" maxlength="42" required placeholder="' +
        tr('写一句话，让它飘过水面', 'Write a line to float across the pool') +
        '" aria-label="' +
        tr('水面留言', 'Floating message') +
        '"><button>' +
        tr('放入水中', 'Let it float') +
        '  ↗</button><span>' +
        tr('仅本次浏览可见', 'Visible only to you') +
        '</span></form>'
      : ''
  return `<div class="contact"><div class="kicker">06 / ${name('contact')}</div><h1>${data.hello[lang]}</h1><a class="email" href="mailto:${data.email}">${data.email}</a><div><button class="cta" id="copy">${tr('复制邮箱', 'Copy email')} <span>⧉</span></button>${link(data.github, 'GitHub')}</div>${edition === 'a' ? thumb('blackbird') : toy('contact')}${note}</div>`
}
function page(id) {
  const g = group(id),
    content =
      g === 'projects'
        ? id === g
          ? projects()
          : project(id)
        : g === 'research'
          ? research(id)
          : { photos, games, about, contact }[g]()
  const nav =
    edition === 'a'
      ? '<a href="#home" class="return">←　' + tr('返回卷轴', 'Back to reel') + '</a>'
      : '<a href="#home" class="return">←　' + tr('泳池', 'Pool') + '</a>'
  return nav + '<div class="paper">' + content + '</div>'
}
// Links in the pool's margin track the visible part of the article.
function connectRail(id) {
  if (edition !== 'b' || ['about', 'contact'].includes(id)) return
  const reader = $('#reader'),
    nav = document.createElement('nav')
  nav.id = 'position'
  nav.setAttribute('aria-label', tr('当前页面', 'On this page'))
  const stops = [],
    g = group(id)
  function add(selector, label) {
    let el = $(selector)
    if (!el) return
    const a = document.createElement('button')
    a.type = 'button'
    a.textContent = label
    a.onclick = () => {
      const inset = reader.getBoundingClientRect().top + 20
      reader.scrollTo({
        top: el.getBoundingClientRect().top + reader.scrollTop - inset,
        behavior: reduce.matches ? 'instant' : 'smooth',
      })
    }
    stops.push({ a, el })
    nav.append(a)
  }
  if (id === 'projects') {
    data.projects.forEach((p) => add('.item[href="#' + p.id + '"]', name(p.id)))
  } else if (g === 'research') {
    const labels = lang ? ['Actions', 'π0.5', 'Gaze', 'AirSim'] : ['动作识别', 'π0.5', '眼动', 'AirSim']
    data.research.forEach((p, i) => add('#study-' + p.id, labels[i]))
  } else if (g === 'photos') {
    add('.gallery', tr('相册', 'Gallery'))
  } else {
    add('.player,.sushi', id === 'sushi' ? tr('流程', 'Flow') : tr('演示', 'Demo'))
    add('.caseTitle', tr('概览', 'Overview'))
    add('.story', id === 'games' ? tr('玩法', 'Gameplay') : tr('实现', 'Details'))
    add('.story .cta', id === 'games' ? tr('作品集', 'Portfolio') : tr('源码', 'Code'))
  }
  add('.next', tr('下一项', 'Next'))
  const back = $('.return')
  back.parentNode.insertBefore(nav, back)
  nav.prepend(back)
  function update() {
    const y = reader.getBoundingClientRect().top + 0.38 * reader.clientHeight
    const current =
      reader.scrollHeight > reader.clientHeight &&
      reader.scrollTop + reader.clientHeight > reader.scrollHeight - 8
        ? stops.at(-1)
        : stops.filter((s) => s.el.getBoundingClientRect().top <= y).at(-1) || stops[0]
    for (let s of stops) {
      if (s === current) s.a.setAttribute('aria-current', 'location')
      else s.a.removeAttribute('aria-current')
    }
  }
  reader.addEventListener('scroll', update, { passive: true })
  update()
  return () => reader.removeEventListener('scroll', update)
}
function connectPage(id, sendNote) {
  const stopNav = connectRail(id)
  const portrait = $('.portrait')
  if (portrait && !reduce.matches) {
    portrait.onpointermove = (e) => {
      const r = portrait.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width - 0.5,
        y = (e.clientY - r.top) / r.height - 0.5
      portrait.style.setProperty('--pitch', -y * 16 + 'deg')
      portrait.style.setProperty('--yaw', x * 19 + 'deg')
      portrait.style.setProperty('--reflection', 50 - x * 100 + '%')
    }
    portrait.onpointerleave = () => portrait.removeAttribute('style')
  }
  if ($('#say'))
    $('#say').onsubmit = (e) => {
      e.preventDefault()
      const text = $('#whisper').value.trim()
      if (text) sendNote(text)
    }
  const player = $('.player'),
    slider = $('.compare input')
  if (player) {
    const v = player.querySelector('video'),
      p = player.querySelector('[data-play]'),
      seek = player.querySelector('input'),
      fs = player.querySelector('[data-full]')
    function sync() {
      p.textContent = v.paused ? '▶' : 'Ⅱ'
      p.setAttribute('aria-label', v.paused ? tr('播放', 'Play') : tr('暂停', 'Pause'))
      player.classList.toggle('paused', v.paused)
    }
    const play = () => v.play().catch(() => sync())
    v.onplay = sync
    v.onpause = sync
    sync()
    p.onclick = player.querySelector('.bigplay').onclick = () => (v.paused ? play() : v.pause())
    seek.oninput = () => {
      if (v.duration) v.currentTime = (v.duration * Number(seek.value)) / 1000
    }
    v.ontimeupdate = () => {
      seek.value = Math.floor((v.currentTime / v.duration || 0) * 1000)
      player.querySelector('time').textContent = '00:' + num(Math.floor(v.currentTime))
    }
    player.querySelector('[data-replay]').onclick = () => {
      v.currentTime = 0
      play()
    }
    fs.onclick = () => {
      if (document.fullscreenElement) document.exitFullscreen()
      else if (player.requestFullscreen) player.requestFullscreen().catch(() => v.webkitEnterFullscreen?.())
      else v.webkitEnterFullscreen?.()
    }
    if (!reduce.matches) play()
  }
  if (slider) slider.oninput = () => slider.parentNode.style.setProperty('--split', slider.value + '%')
  if ($('#copy'))
    $('#copy').onclick = async () => {
      let ok = true
      try {
        await navigator.clipboard.writeText(data.email)
      } catch {
        const r = document.createRange()
        r.selectNodeContents($('.email'))
        getSelection().removeAllRanges()
        getSelection().addRange(r)
        try {
          ok = document.execCommand('copy')
        } catch {
          ok = false
        }
      }
      const msg = $('#toast')
      msg.textContent = ok
        ? tr('邮箱已复制', 'Email copied')
        : tr('已选中邮箱，请复制', 'Email selected. Copy to continue.')
      anim(
        msg,
        [{ opacity: 0 }, { opacity: 1, offset: 0.1 }, { opacity: 1, offset: 0.87 }, { opacity: 0 }],
        1700,
      )
    }
  if (!reduce.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries)
          if (e.isIntersecting) {
            e.target.classList.add('seen')
            observer.unobserve(e.target)
          }
      },
      { root: $('#reader'), threshold: 0.05 },
    )
    document.querySelectorAll('.study,.story>p,.next,.photo,.item,.results,.simulation').forEach((n) => {
      n.classList.add('enter')
      observer.observe(n)
    })
    return () => {
      observer.disconnect()
      stopNav?.()
    }
  }
  return stopNav
}
export { page, connectPage }
