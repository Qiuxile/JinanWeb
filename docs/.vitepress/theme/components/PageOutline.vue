<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { onContentUpdated, useData, useRoute } from 'vitepress'
import OutlineSidebar from './OutlineSidebar.vue'

/**
 * 页面右侧大纲：把 VitePress 默认的 outline 换成文章页那套样式。
 *
 * 注意：VitePress 的 page.headers 在构建产物里通常是空的，
 * 官方 outline 是在 onContentUpdated 里扫描 DOM 得到的，这里沿用同样的做法。
 */

const { theme } = useData()
const route = useRoute()

interface FlatHeading {
  level: number
  text: string
  slug: string
}

const items = ref<FlatHeading[]>([])
const panelRef = ref<HTMLElement | null>(null)
const activeIndex = ref(-1)
const autoCenter = ref(true)
let raf = 0

const title = (() => {
  const outline = theme.value.outline
  return (typeof outline === 'object' && outline?.label) || '本页目录'
})()

function outlineLevels(): [number, number] {
  const outline = theme.value.outline
  if (typeof outline === 'object' && Array.isArray(outline.level)) {
    return [outline.level[0] ?? 2, outline.level[1] ?? 6]
  }
  return [2, 6]
}

function scan() {
  const [min, max] = outlineLevels()
  const nodes = document.querySelectorAll<HTMLElement>(
    '.vp-doc h1, .vp-doc h2, .vp-doc h3, .vp-doc h4, .vp-doc h5, .vp-doc h6'
  )
  const out: FlatHeading[] = []
  nodes.forEach((el) => {
    const level = Number(el.tagName.slice(1))
    if (level < min || level > max) return
    if (!el.id) return
    // 去掉标题后的锚点符号（​）再取文本
    const clone = el.cloneNode(true) as HTMLElement
    clone.querySelectorAll('.header-anchor').forEach((a) => a.remove())
    const text = (clone.textContent ?? '').trim()
    if (!text) return
    out.push({ level, text, slug: decodeURIComponent(el.id) })
  })
  items.value = out
}

const headingEl = (slug: string) => document.getElementById(slug)

function updateActive() {
  const list = items.value
  if (!list.length) {
    activeIndex.value = -1
    return
  }
  // 视口上方 110px 处视为「当前阅读位置」；还没滚过第一个标题时就选中第一项
  const probe = window.scrollY + 110
  let cur = -1
  for (let i = 0; i < list.length; i++) {
    const el = headingEl(list[i].slug)
    if (!el) continue
    const top = el.getBoundingClientRect().top + window.scrollY
    if (top <= probe) cur = i
    else break
  }
  activeIndex.value = cur === -1 ? 0 : cur
}

function onScroll() {
  if (raf) cancelAnimationFrame(raf)
  raf = requestAnimationFrame(() => {
    raf = 0
    updateActive()
  })
}

/** 列表比面板高时关掉自动居中，改由面板自己滚动 */
function measure() {
  const panel = panelRef.value
  if (!panel) return
  autoCenter.value = panel.scrollHeight <= panel.clientHeight + 4
}

function go(index: number) {
  const item = items.value[index]
  if (!item) return
  const el = headingEl(item.slug)
  if (!el) return
  activeIndex.value = index
  const top = el.getBoundingClientRect().top + window.scrollY - 96
  window.scrollTo({ top, behavior: 'smooth' })
  history.replaceState(history.state, '', `#${item.slug}`)
}

function keepActiveVisible(index: number) {
  if (autoCenter.value || index < 0) return
  const panel = panelRef.value
  const el = panel?.querySelectorAll<HTMLElement>('.vb-ol-item')[index]
  if (!panel || !el) return
  const panelRect = panel.getBoundingClientRect()
  const elRect = el.getBoundingClientRect()
  if (elRect.top < panelRect.top) panel.scrollTop -= panelRect.top - elRect.top + 8
  else if (elRect.bottom > panelRect.bottom) panel.scrollTop += elRect.bottom - panelRect.bottom + 8
}

onContentUpdated(scan)

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', measure)
  nextTick(() => {
    measure()
    updateActive()
  })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', measure)
  if (raf) cancelAnimationFrame(raf)
})

watch(
  () => route.path,
  async () => {
    activeIndex.value = -1
    await nextTick()
    scan()
    measure()
    updateActive()
  }
)

watch(items, () =>
  nextTick(() => {
    measure()
    updateActive()
  })
)

watch(activeIndex, (i) => keepActiveVisible(i))
</script>

<template>
  <div v-if="items.length" ref="panelRef" class="vb-outline">
    <p class="vb-outline-title">{{ title }}</p>
    <OutlineSidebar
      :items="items"
      :active-index="activeIndex"
      :auto-center="autoCenter"
      @select="go"
    />
  </div>
</template>
