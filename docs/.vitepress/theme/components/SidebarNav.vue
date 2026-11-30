<script setup lang="ts">
import { computed } from 'vue'
import { useData, useRoute, useRouter } from 'vitepress'
import BranchedMenu from './BranchedMenu.vue'
import type { BranchedMenuChild, BranchedMenuItem } from './BranchedMenu.vue'

/**
 * 用 Vue Bits 的 BranchedMenu 替换 VitePress 默认侧边栏导航。
 * 数据直接来自 themeConfig.sidebar（会被序列化到客户端），按当前路径匹配分组。
 */

const { theme } = useData()
const route = useRoute()
const router = useRouter()

/** 把链接规范成站点实际路由：补 .html、去 hash/query、解码 */
function normalizeHref(href: string): string {
  let path = (href || '/').split('#')[0].split('?')[0]
  try {
    path = decodeURI(path)
  } catch {
    /* 保留原样 */
  }
  if (path === '/' || path === '') return '/'
  if (!/\.[a-z0-9]+$/i.test(path)) path = `${path.replace(/\/$/, '')}.html`
  return path
}

const currentHref = computed(() => normalizeHref(route.path))

interface SidebarLinkItem {
  text: string
  link: string
}

interface SidebarGroup {
  text: string
  items?: (SidebarLinkItem | SidebarGroup)[]
}

const groups = computed<SidebarGroup[]>(() => {
  const sidebar = theme.value.sidebar
  if (!sidebar || Array.isArray(sidebar) || sidebar === false) return []

  const keys = Object.keys(sidebar).sort((a, b) => b.length - a.length)
  const key = keys.find((k) => currentHref.value.startsWith(k))
  if (!key) return []

  const value = sidebar[key] as SidebarGroup[] | { items?: SidebarGroup[] } | undefined | false
  if (!value) return []

  const list = Array.isArray(value) ? value : value.items
  return (list ?? []) as SidebarGroup[]
})

const items = computed<BranchedMenuItem[]>(() => {
  const out: BranchedMenuItem[] = []
  for (const group of groups.value) {
    const links = (group.items ?? []).filter((item): item is SidebarLinkItem => Boolean(item && 'link' in item && item.link))
    if (!links.length) continue
    // 只有一个子项的分组直接渲染成叶子节点，避免"点开只有一行"
    if (links.length === 1) {
      out.push({ label: group.text, value: normalizeHref(links[0].link) })
      continue
    }
    const children: BranchedMenuChild[] = links.map((item) => ({
      value: normalizeHref(item.link),
      label: item.text
    }))
    out.push({ label: group.text, children })
  }
  return out
})

const openIndex = computed(() => {
  const index = items.value.findIndex((item) =>
    item.children ? item.children.some((kid) => kid.value === currentHref.value) : item.value === currentHref.value
  )
  return index >= 0 ? index : 0
})

const go = (value: string) => {
  if (value && value !== currentHref.value) router.go(value)
}
</script>

<template>
  <BranchedMenu
    v-if="items.length"
    class="jinan-sidebar-menu"
    :items="items"
    :default-open="[openIndex]"
    :active-value="currentHref"
    color="var(--vb-text-soft)"
    accent-color="var(--vb-accent)"
    line-color="var(--vb-border-strong)"
    :width="272"
    :row-height="32"
    :indent="30"
    :trunk="10"
    :radius="8"
    :line-width="1.5"
    :font-size="13"
    :draw-duration="420"
    :fold-duration="280"
    @select="go"
  />
</template>
