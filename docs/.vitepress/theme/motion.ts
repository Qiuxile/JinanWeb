/**
 * 全站动效：滚动进场 + 路由切换动画
 * 只在客户端运行；尊重 prefers-reduced-motion；JS 不执行时内容照常可见。
 */

const SELECTOR = [
  '.vp-doc > h2',
  '.vp-doc > h3',
  '.vp-doc > div[class*="language-"]',
  '.vp-doc > table',
  '.vp-doc > blockquote',
  '.vp-doc > .custom-block',
  '.vp-doc > ul',
  '.vp-doc > ol',
  '.vb-section-head',
  '.vb-card',
  '.vb-section',
  '.VPDocFooter'
].join(',')

let observer: IntersectionObserver | null = null

function reduced() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

function onIntersect(entries: IntersectionObserverEntry[]) {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    const el = entry.target as HTMLElement
    el.classList.add('is-in')
    observer?.unobserve(el)
  }
}

/** 打开动效开关；不支持 IntersectionObserver 或用户要求减少动效时直接返回 */
export function startMotion() {
  if (typeof window === 'undefined' || reduced() || typeof IntersectionObserver === 'undefined') return
  document.documentElement.classList.add('vb-motion')
  observer = new IntersectionObserver(onIntersect, {
    rootMargin: '0px 0px -6% 0px',
    threshold: 0.06
  })
}

/** 给当前页面的内容块挂上进场动画（首屏内的元素错峰直接入场） */
export function revealContent() {
  if (typeof window === 'undefined') return

  if (!observer) {
    document.querySelectorAll('[data-motion]').forEach((el) => el.classList.add('is-in'))
    return
  }

  const nodes = document.querySelectorAll<HTMLElement>(SELECTOR)
  const viewport = window.innerHeight * 0.92

  nodes.forEach((el) => {
    if (el.hasAttribute('data-motion')) return
    el.setAttribute('data-motion', '')
    // 首屏内的元素直接视为已进场（同一帧内完成，避免加载时先显示再隐藏的闪烁）；
    // 只有滚动到视口外的内容才需要进场动画。
    if (el.getBoundingClientRect().top < viewport) {
      el.classList.add('is-in')
      return
    }
    observer?.observe(el)
  })
}

/** 路由切换时重播页面进场动画 */
export function replayPageTransition() {
  if (typeof window === 'undefined' || reduced()) return
  const el = document.querySelector<HTMLElement>('.vp-doc')
  if (!el) return
  el.classList.remove('vb-page-in')
  void el.offsetWidth
  el.classList.add('vb-page-in')
}
