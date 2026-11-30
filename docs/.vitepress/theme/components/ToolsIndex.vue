<script setup lang="ts">
import { h } from 'vue'
import { useData, useRouter } from 'vitepress'
import AnimatedList from './AnimatedList.vue'
import type { AnimatedListItem } from './AnimatedList.vue'

/**
 * 推荐工具列表：用 Vue Bits 的 AnimatedList 渲染（放在 /JinanRec/Jinan推荐 页面里）。
 */

const { isDark } = useData()
const router = useRouter()

interface Tool {
  icon: string
  name: string
  description: string
  meta: string
  href: string
}

const TOOLS: Tool[] = [
  {
    icon: '/icons/tr.svg',
    name: 'Tr',
    description: '终端里的 AI 翻译：CLI + TUI，支持文件与离线',
    meta: '开源 · 纯 Go',
    href: '/JinanRec/Tr.html'
  },
  {
    icon: '/icons/hotkey.svg',
    name: 'HotKey',
    description: '拖拽式零代码热键自动化，内置 AST 安全沙箱',
    meta: 'MIT · Windows',
    href: '/JinanRec/HotKey.html'
  }
]

const brandIcon = (src: string) => () =>
  h('img', { src, alt: '', class: 'al-brand-icon', draggable: 'false', loading: 'lazy' })

const items = TOOLS.map((tool) => ({
  icon: brandIcon(tool.icon),
  title: tool.name,
  description: tool.description,
  meta: tool.meta
}))

const onItemSelect = (_item: AnimatedListItem, index: number) => {
  const tool = TOOLS[index]
  if (tool) router.go(tool.href)
}
</script>

<template>
  <AnimatedList
    :items="items"
    :on-item-select="onItemSelect"
    :theme="isDark ? 'dark' : 'light'"
    accent-color="var(--vb-accent)"
    animation="pop"
    :stagger="0.07"
    :max-height="248"
    :width="440"
    :radius="12"
    :gap="8"
  />
</template>
