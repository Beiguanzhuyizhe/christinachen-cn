import {
  data,
  $,
  htmlText,
  edition,
  html,
  lang,
  night,
  reduce,
  tr,
  keys,
  routes,
  name,
  group,
  rich,
  clean,
  preferences,
  media,
  movies,
  icons,
  anim,
  clamp,
} from './shared.js'
import { page, connectPage } from './pages.js'
import gallery from './photos.js'
const stage = $('#stage'),
  reader = $('#reader'),
  paper = $('#page'),
  menu = $('#indexDialog'),
  search = $('#query'),
  results = $('#matches'),
  viewer = $('#viewer')
let id = '',
  view,
  expiry,
  unwatch,
  lastFocus,
  revision = 0
const titles = { a: ['卷轴', 'Reel'], b: ['泳池', 'Pool'] }
const route = () => (routes.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home')
function navigate(to) {
  if (menu.open) menu.close()
  if (viewer.open) viewer.close()
  if (route() !== to) location.hash = to
  else if (to === 'home') view?.reset?.()
  else reader.scrollTo({ top: 0, behavior: reduce.matches ? 'instant' : 'smooth' })
}
function chrome() {
  preferences(lang, night)
  $('#menu span').textContent = tr('目录', 'Index')
  $('#search span').textContent = tr('搜索', 'Search')
  $('#search').setAttribute('aria-label', tr('搜索', 'Search'))
  $('#lights').setAttribute('aria-label', tr('深色模式', 'Dark theme'))
  $('#lights').setAttribute('aria-checked', String(night))
  $('#home').setAttribute('aria-label', 'Mohan Chen · ' + tr('返回', 'Back to ') + titles[edition][lang])
  document
    .querySelectorAll('[data-lang]')
    .forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.lang === lang)))
  menu.setAttribute('aria-label', tr('目录与搜索', 'Index and search'))
  search.placeholder = tr('搜索项目、研究和页面', 'Find a project, study or page')
  search.setAttribute('aria-label', search.placeholder)
  menu.querySelector('.x').setAttribute('aria-label', tr('关闭', 'Close'))
  document.title =
    (id && id !== 'home' ? name(id) + ' · ' : '') + tr('陈墨涵 · Mohan Chen', 'Mohan Chen · 陈墨涵')
}
function changePrefs(l, d) {
  const diff = l !== lang
  preferences(l, d)
  chrome()
  view?.refresh?.()
  if ($('.bio .city')) $('.bio .city').src = media(night ? 'night' : 'day')
  if (diff && id !== 'home') {
    const v = paper.querySelector('video'),
      t = v?.currentTime,
      paused = v?.paused
    const note = $('#whisper')?.value,
      split = $('.compare input')?.value
    const nodes = Array.from(paper.querySelectorAll('.study,.item,.story>p,.caseTitle,.next,.photo,.bio p'))
    const k = nodes.findIndex((n) => n.getBoundingClientRect().bottom > 100),
      top = nodes[k]?.getBoundingClientRect().top
    const ratio = reader.scrollTop / Math.max(1, reader.scrollHeight - reader.clientHeight)
    fill()
    const to = paper.querySelectorAll('.study,.item,.story>p,.caseTitle,.next,.photo,.bio p')[k]
    if (to) reader.scrollTop += to.getBoundingClientRect().top - top
    else reader.scrollTop = ratio * (reader.scrollHeight - reader.clientHeight)
    if (note && $('#whisper')) $('#whisper').value = note
    if (split && $('.compare input')) {
      const n = $('.compare input')
      n.value = split
      n.oninput()
    }
    const newV = paper.querySelector('video')
    if (newV) {
      if (t) newV.currentTime = t
      if (paused) newV.pause()
    }
  }
}
function fill() {
  unwatch?.()
  paper.innerHTML = page(id)
  unwatch = connectPage(id, (text) => view?.note(text))
}
function show(initial = false) {
  const previous = id,
    next = route()
  if (!initial && next === id) return
  id = next
  const home = id === 'home',
    fromHome = previous === 'home' || !previous,
    old = group(previous)
  if (menu.open) menu.close()
  if (viewer.open) viewer.close()
  chrome()
  clearTimeout(expiry)
  revision++
  const token = revision
  const previousBox = paper.getBoundingClientRect()
  reader.getAnimations().forEach((a) => a.cancel())
  const dim = edition === 'a',
    bottom = edition === 'b' && ['about', 'contact'].includes(group(id))
  html.dataset.route = id
  html.dataset.panel = home ? 'home' : dim ? 'flat' : bottom ? 'bottom' : 'side'
  html.dataset.section = group(id)
  if (fromHome && document.activeElement?.closest('#stage')) lastFocus = document.activeElement
  view?.route?.(id, previous, initial)
  if (home) {
    paper.querySelector('video')?.pause()
    if (!initial)
      anim(
        reader,
        [
          { opacity: 1, transform: 'none' },
          {
            opacity: 0,
            transform: dim
              ? 'scale(.97) translateY(30px)'
              : old === 'about' || old === 'contact'
                ? 'translateY(-12%)'
                : 'translateX(-16%)',
          },
        ],
        370,
      )
    reader.inert = true
    expiry = setTimeout(
      () => {
        reader.hidden = true
        unwatch?.()
        paper.innerHTML = ''
      },
      initial || reduce.matches ? 0 : 365,
    )
    if (previous && lastFocus?.isConnected) lastFocus.focus({ preventScroll: true })
    else if (previous) $('#home').focus({ preventScroll: true })
  } else {
    reader.hidden = false
    reader.inert = false
    const study = group(id) === 'research' && old === 'research'
    if (!study) {
      fill()
      reader.scrollTop = 0
      anim(
        reader,
        [
          {
            opacity: 0,
            transform: !fromHome
              ? 'translateY(27px)'
              : bottom
                ? 'translateY(-19%)'
                : dim
                  ? 'perspective(1600px) rotateX(10deg) scale(.89)'
                  : 'translateX(-16%)',
          },
          { opacity: 1, transform: 'none' },
        ],
        fromHome ? 710 : 410,
        fromHome && !initial ? 125 : 0,
      )
    }
    reader.focus({ preventScroll: true })
    if (group(id) === 'research')
      requestAnimationFrame(() => {
        if (revision !== token) return
        document
          .querySelectorAll('.subnav>a')
          .forEach((a) => a.classList.toggle('current', a.hash === '#' + id))
        const el = $('#study-' + id)
        reader.scrollTo({
          top: el
            ? el.getBoundingClientRect().top - reader.getBoundingClientRect().top + reader.scrollTop - 88
            : 0,
          behavior: study && !reduce.matches ? 'smooth' : 'instant',
        })
      })
  }
}
function index() {
  let q = search.value.toLocaleLowerCase().trim(),
    ids = q ? routes : keys
  const snippets = {
    home: data.hero,
    photos: [data.photo, ...gallery.map((g) => g.title)],
    games: data.game,
    about: data.about,
    contact: [data.hello, data.email, 'GitHub'],
  }
  let matches = ids.filter((k) => {
    const entry = [...data.projects, ...data.research].find((x) => x.id === k)
    return (
      !q ||
      [
        k,
        name(k),
        JSON.stringify(entry || snippets[k] || ''),
        keys.includes(k)
          ? [
              '首页 Home',
              '项目 Projects',
              '研究 Research',
              '摄影 Photography',
              '游戏 Games',
              '关于 About',
              '联系 Contact',
            ][keys.indexOf(k)]
          : '',
      ]
        .join(' ')
        .toLocaleLowerCase()
        .includes(q)
    )
  })
  results.innerHTML =
    matches
      .map(
        (k) =>
          '<a href="#' +
          k +
          '"><small>0' +
          keys.indexOf(group(k)) +
          '</small><strong>' +
          name(k) +
          '</strong><span>↗</span></a>',
      )
      .join('') || '<p>' + tr('没有匹配结果', 'No matches') + '</p>'
  if (!q)
    results.innerHTML +=
      '<div class="quick">' +
      data.projects.map((p) => '<a href="#' + p.id + '">' + name(p.id) + '</a>').join('') +
      '</div>'
}
function directory() {
  search.value = ''
  index()
  menu.showModal()
  search.focus()
}
$('#menu').onclick = $('#search').onclick = directory
$('#home').onclick = (e) => {
  e.preventDefault()
  navigate('home')
}
$('#lights').onclick = () => changePrefs(lang, !night)
document.querySelectorAll('[data-lang]').forEach((b) => (b.onclick = () => changePrefs(+b.dataset.lang, night)))
reduce.addEventListener?.('change', () => view?.refresh?.())
search.oninput = index
search.onkeydown = (e) => {
  if (e.isComposing) return
  if (e.key === 'Enter') {
    e.preventDefault()
    e.stopPropagation()
    results.querySelector('a')?.click()
    return
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    results.querySelector('a')?.focus()
  }
}
for (let d of [menu, viewer])
  d.addEventListener('click', (e) => {
    if (e.target === d || e.target.closest('[data-dismiss]')) d.close()
  })
menu.addEventListener('click', (e) => {
  let a = e.target.closest('a')
  if (a) {
    e.preventDefault()
    navigate(a.hash.slice(1))
  }
})
let photo = 0,
  frame = 0,
  startX = 0
function slide(dir = 0) {
  const g = gallery[photo],
    n = g.images.length
  frame = (frame + dir + n) % n
  let f = g.images[frame]
  viewer.innerHTML = `<section><header><button data-dismiss>←　${tr('返回摄影', 'Back to photography')}</button><button class="x" data-dismiss aria-label="${tr('关闭', 'Close')}">×</button></header>
 <div class="photo-frame"><img src="${f.src}" alt="${htmlText(f.alt[lang])}" decoding="async" fetchpriority="high"></div><footer aria-live="polite"><strong>${htmlText(g.title[lang])}　${g.sample ? tr('AI 样张', 'AI sample') : ''}</strong>
 ${n > 1 ? '<button data-dir="-1" aria-label="' + tr('上一张', 'Previous') + '">←</button><span>' + (frame + 1) + ' / ' + n + '</span><button data-dir="1" aria-label="' + tr('下一张', 'Next') + '">→</button>' : ''}</footer></section>`
  viewer.setAttribute('aria-label', g.title[lang])
  if (!viewer.open) viewer.showModal()
  const panel = viewer.querySelector('.photo-frame')
  const image = panel.querySelector('img')
  const neighbor = g.images[(frame + (dir < 0 ? -1 : 1) + n) % n]
  // The matching gallery preview stays in place until this specific frame decodes.
  if (f.thumb) panel.style.backgroundImage = 'url("' + f.thumb + '")'
  image
    .decode()
    .then(() => {
      if (!panel.isConnected || !viewer.open) return
      panel.classList.add('ready')
      const connection = navigator.connection
      if (n > 1 && !connection?.saveData && !/2g/.test(connection?.effectiveType || '')) {
        const next = new Image()
        next.fetchPriority = 'low'
        next.src = neighbor.src
      }
    })
    .catch(() => {
      if (!panel.isConnected) return
      if (f.thumb && !image.naturalWidth) image.src = f.thumb
      panel.classList.add('ready')
    })
  anim(
    panel,
    [
      { opacity: 0.84, transform: 'translateX(' + dir * 18 + 'px) scale(.994)' },
      { opacity: 1, transform: 'none' },
    ],
    310,
  )
  if (dir) viewer.querySelector('[data-dir="' + dir + '"]')?.focus({ preventScroll: true })
}
viewer.addEventListener('click', (e) => {
  if (e.target.closest('[data-dir]')) slide(+e.target.closest('[data-dir]').dataset.dir)
})
viewer.ontouchstart = (e) => {
  startX = e.touches[0].clientX
}
viewer.ontouchend = (e) => {
  let x = e.changedTouches[0].clientX - startX
  if (Math.abs(x) > 55 && gallery[photo].images.length > 1) slide(x < 0 ? 1 : -1)
}
paper.addEventListener('click', (e) => {
  const el = e.target.closest('[data-photo]')
  if (el) {
    photo = +el.dataset.photo
    frame = Number(el.dataset.frame || 0)
    slide()
  }
  const a = e.target.closest('a[href^="#"]')
  if (a) {
    e.preventDefault()
    navigate(a.hash.slice(1))
  }
})
window.addEventListener('keydown', (e) => {
  if (viewer.open) {
    if (gallery[photo].images.length > 1 && ['ArrowLeft', 'ArrowRight'].includes(e.key))
      slide(e.key === 'ArrowLeft' ? -1 : 1)
    return
  }
  if (menu.open || document.fullscreenElement || e.target.matches('input,textarea')) return
  if (e.key === 'Escape' && id !== 'home') {
    e.preventDefault()
    navigate('home')
  }
  if (e.key === '/' || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
    e.preventDefault()
    directory()
  }
})
window.addEventListener('hashchange', () => show())
window.addEventListener('pageshow', (e) => {
  if (e.persisted) {
    try {
      changePrefs(
        localStorage.getItem('chenmohan-portfolio-lang') === 'en' ? 1 : 0,
        localStorage.getItem('mohan-mode') === 'dark',
      )
    } catch {}
  }
})
history.scrollRestoration = 'manual'
chrome()
try {
  const mod = await import('./' + edition + '/index.js')
  view = await mod.mount(stage, navigate, directory)
} catch (e) {
  console.error(e)
  stage.innerHTML =
    '<div class="fallback"><h1>' +
    data.hero[lang][0] +
    '</h1>' +
    keys
      .slice(1)
      .map((k) => '<a href="#' + k + '">' + name(k) + '</a>')
      .join('') +
    '</div>'
}
show(true)
requestAnimationFrame(() => {
  if (+getComputedStyle($('#boot')).opacity < 0.45) $('#boot').remove()
  stage.setAttribute('aria-busy', 'false')
  setTimeout(() => $('#boot')?.remove(), 260)
})
