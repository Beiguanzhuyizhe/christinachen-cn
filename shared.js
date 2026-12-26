import data from './content.js'
const $ = (s) => document.querySelector(s),
  html = document.documentElement,
  edition = html.dataset.edition
const read = (k) => {
  try {
    return localStorage.getItem(k)
  } catch {}
}
const save = (k, v) => {
  try {
    localStorage.setItem(k, v)
  } catch {}
}
let lang = Number(read('mohan-lang') === 'en'),
  night = html.dataset.theme === 'dark',
  reduce = matchMedia('(prefers-reduced-motion: reduce)')
const tr = (a, b) => (lang ? b : a)
const keys = ['home', 'projects', 'research', 'photos', 'games', 'about', 'contact']
const routes = [...keys, ...data.projects.map((p) => p.id), ...data.research.map((r) => r.id)]
const labels = {
  home: ['首页', 'Home'],
  projects: ['项目', 'Projects'],
  research: ['研究', 'Research'],
  photos: ['摄影', 'Photography'],
  games: ['游戏', 'Games'],
  about: ['关于我', 'About'],
  contact: ['写信给我', 'Say hello'],
}
const group = (id) =>
  data.projects.some((p) => p.id === id) ? 'projects' : data.research.some((q) => q.id === id) ? 'research' : id
function name(id) {
  return (labels[id] || [...data.projects, ...data.research].find((o) => o.id === id)?.name || labels.home)[lang]
}
const htmlText = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const clean = (s) => s.replace(/\*|\x60/g, '').replace(/\[(.+?)\]\(.+?\)/g, '$1')
function rich(s) {
  return s
    .replace(/&/g, '&amp;')
    .replaceAll('<', '&lt;')
    .replace(/\[([^\]]+)\]\((https:\/\/[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1 ↗</a>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\x60(.*?)\x60/g, '<code>$1</code>')
}
function preferences(l, d) {
  lang = l
  night = d
  html.lang = lang ? 'en' : 'zh-CN'
  html.dataset.theme = d ? 'dark' : 'light'
  document.querySelector('meta[name=theme-color]').content = d
    ? edition === 'a'
      ? '#0a0b0c'
      : '#31343a'
    : '#f6f5ef'
  save('mohan-mode', night ? 'dark' : 'light')
  save('mohan-lang', lang ? 'en' : 'zh')
  save('chenmohan-portfolio-lang', lang ? 'en' : 'zh')
}
const media = (id) => '/media/' + id + '.webp',
  movies = ['course', 'atlas', 'chat', 'reveal', 'games']
const icons = ['about', 'photos', 'contact', 'course', 'atlas', 'chat', 'research', 'games']
const $img = (src) => {
  let img = new Image()
  img.src = src
  return img
}
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
const anim = (el, frames, duration = 520, delay = 0) =>
  el?.animate?.(frames, {
    duration: reduce.matches ? 1 : duration,
    delay: reduce.matches ? 0 : delay,
    easing: 'cubic-bezier(.22,.72,.13,1)',
    fill: 'backwards',
  })
export {
  data,
  $,
  htmlText,
  html,
  edition,
  lang,
  night,
  reduce,
  read,
  save,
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
  $img,
  clamp,
  ease,
  anim,
}
