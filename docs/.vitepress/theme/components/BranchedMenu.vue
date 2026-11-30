<script lang="ts">
import type { Component } from 'vue'
import type { IconArray } from '@hugeicons/vue'

export interface BranchedMenuChild {
  value: string
  label: string
  icon?: IconArray | Component
}

export interface BranchedMenuItem {
  label: string
  value?: string
  children?: BranchedMenuChild[]
}

export interface BranchedMenuProps {
  items?: BranchedMenuItem[]
  defaultOpen?: number | number[]
  defaultActive?: string
  activeValue?: string
  color?: string
  accentColor?: string
  lineColor?: string
  width?: number
  rowHeight?: number
  indent?: number
  trunk?: number
  radius?: number
  lineWidth?: number
  fontSize?: number
  drawDuration?: number
  foldDuration?: number
  className?: string
}
</script>

<script setup lang="ts">
import {
  CursorPointer01Icon,
  Download04Icon,
  Layers01Icon,
  Notification03Icon,
  PaintBoardIcon,
  Rocket01Icon,
  Settings02Icon,
  TextFontIcon
} from '@hugeicons/core-free-icons'
import { HugeiconsIcon } from '@hugeicons/vue'
import { computed, onMounted, onUnmounted, ref, watch, type CSSProperties } from 'vue'

/**
 * BranchedMenu —— 移植自 Vue Bits（vue-bits.dev）
 * 与原版的区别：把 Tailwind 原子类换成了 scoped CSS，并新增 activeValue 受控属性，
 * 便于跟路由同步（原版只在挂载时读取 defaultActive）。
 * 配色通过 --bm-* 变量注入，因此可以直接传 CSS 变量字符串。
 */

const DEFAULT_ITEMS: BranchedMenuItem[] = [
  {
    label: 'Getting started',
    children: [
      { value: 'install', label: 'Installation', icon: Download04Icon },
      { value: 'quick', label: 'Quick start', icon: Rocket01Icon },
      { value: 'config', label: 'Configuration', icon: Settings02Icon },
      { value: 'theming', label: 'Theming', icon: PaintBoardIcon }
    ]
  },
  {
    label: 'Components',
    children: [
      { value: 'buttons', label: 'Buttons', icon: CursorPointer01Icon },
      { value: 'typography', label: 'Typography', icon: TextFontIcon },
      { value: 'overlays', label: 'Overlays', icon: Layers01Icon },
      { value: 'toasts', label: 'Toasts', icon: Notification03Icon }
    ]
  }
]

const PAD = 6
const MARK = 16

const toSet = (open: number | number[]) => new Set(Array.isArray(open) ? open : open >= 0 ? [open] : [])

const props = withDefaults(defineProps<BranchedMenuProps>(), {
  items: undefined,
  defaultOpen: 0,
  defaultActive: '',
  activeValue: '',
  color: '#f5f5f5',
  accentColor: '#f5f5f5',
  lineColor: '#3f3f46',
  width: 240,
  rowHeight: 36,
  indent: 40,
  trunk: 14,
  radius: 10,
  lineWidth: 1.5,
  fontSize: 14,
  drawDuration: 400,
  foldDuration: 300,
  className: ''
})

const emit = defineEmits<{
  select: [value: string, item: BranchedMenuChild | BranchedMenuItem]
  toggle: [index: number, open: boolean]
}>()

const menuItems = computed(() => props.items ?? DEFAULT_ITEMS)

const initialOpen = toSet(props.defaultOpen)
const open = ref<Set<number>>(new Set(initialOpen))
const active = ref(
  props.defaultActive ||
    props.activeValue ||
    (menuItems.value.find((it, i) => it.children && initialOpen.has(i))?.children?.[0]?.value ?? '')
)

const navRef = ref<HTMLElement | null>(null)
const markerRef = ref<HTMLSpanElement | null>(null)
const heads: (HTMLButtonElement | null)[] = []
let resizeObserver: ResizeObserver | null = null

const activeSection = computed(() =>
  menuItems.value.findIndex((it) => it.children?.some((kid) => kid.value === active.value))
)
const markerShown = computed(() => activeSection.value >= 0 && open.value.has(activeSection.value))

const place = (glide: boolean) => {
  const m = markerRef.value
  const el = heads[activeSection.value]
  if (!m) return
  const on = markerShown.value && el
  if (!glide) m.style.transition = 'none'
  if (on) m.style.top = `${el.offsetTop + (el.offsetHeight - MARK) / 2}px`
  m.toggleAttribute('data-on', Boolean(on))
  if (!glide) {
    void m.offsetHeight
    m.style.transition = ''
  }
}

const bindMarker = () => {
  resizeObserver?.disconnect()
  place(true)
  let first = true
  resizeObserver = new ResizeObserver(() => {
    if (first) {
      first = false
      return
    }
    place(false)
  })
  if (navRef.value) resizeObserver.observe(navRef.value)
}

onMounted(bindMarker)
onUnmounted(() => resizeObserver?.disconnect())
watch(() => [activeSection.value, markerShown.value, menuItems.value, props.fontSize, props.rowHeight], bindMarker, {
  flush: 'post'
})

// 受控模式：外部（路由）变化时同步选中项，并展开它所在的分组
watch(
  () => props.activeValue,
  (value) => {
    if (!value || value === active.value) return
    active.value = value
    const index = menuItems.value.findIndex((it) => it.children?.some((kid) => kid.value === value))
    if (index >= 0 && !open.value.has(index)) {
      const next = new Set(open.value)
      next.add(index)
      open.value = next
    }
  },
  { immediate: true }
)

watch(
  () => props.items,
  () => {
    const index = menuItems.value.findIndex((it) => it.children?.some((kid) => kid.value === active.value))
    if (index >= 0 && !open.value.has(index)) {
      const next = new Set(open.value)
      next.add(index)
      open.value = next
    }
  }
)

const select = (value: string, item: BranchedMenuChild | BranchedMenuItem) => {
  active.value = value
  emit('select', value, item)
}
const toggle = (i: number) => {
  const next = new Set(open.value)
  const isOpen = !next.has(i)
  if (isOpen) next.add(i)
  else next.delete(i)
  open.value = next
  emit('toggle', i, isOpen)
}

const r = computed(() => Math.min(props.radius, props.rowHeight / 2 - 2))
const endX = computed(() => props.indent - 8)
const rowY = (k: number) => PAD + k * props.rowHeight + props.rowHeight / 2
const branch = (k: number) =>
  `M ${props.trunk} ${rowY(k) - r.value} A ${r.value} ${r.value} 0 0 0 ${props.trunk + r.value} ${rowY(k)} H ${endX.value}`
const reach = (k: number) =>
  `M ${props.trunk} 0 V ${rowY(k) - r.value} A ${r.value} ${r.value} 0 0 0 ${props.trunk + r.value} ${rowY(k)} H ${endX.value}`
const length = (k: number) => rowY(k) - r.value + (Math.PI * r.value) / 2 + (endX.value - props.trunk - r.value)
const trunkPath = (count: number) => `M ${props.trunk} 0 V ${rowY(count - 1) - r.value}`

const isIconData = (icon: BranchedMenuChild['icon']) => Array.isArray(icon)

const navStyle = computed(
  () =>
    ({
      '--bm-w': `${props.width}px`,
      '--bm-ink': props.color,
      '--bm-accent': props.accentColor,
      '--bm-line': props.lineColor,
      '--bm-font': `${props.fontSize}px`,
      '--bm-row': `${props.rowHeight}px`,
      '--bm-indent': `${props.indent}px`,
      '--bm-line-w': props.lineWidth,
      '--bm-draw': `${props.drawDuration}ms`,
      '--bm-muted': `color-mix(in srgb, ${props.color} 55%, transparent)`,
      '--bm-fold': `${props.foldDuration}ms`
    }) as CSSProperties
)
</script>

<template>
  <nav ref="navRef" class="bm-nav" :class="className" :style="navStyle">
    <span ref="markerRef" class="bm-marker" aria-hidden="true"></span>

    <div
      v-for="(item, i) in menuItems"
      :key="item.value ?? item.label"
      class="bm-section"
      :data-open="item.children && open.has(i) ? '' : undefined"
    >
      <button
        :ref="(el) => (heads[i] = el as HTMLButtonElement | null)"
        type="button"
        class="bm-head"
        :aria-expanded="item.children ? open.has(i) : undefined"
        :aria-current="!item.children && (item.value ?? item.label) === active ? 'true' : undefined"
        :data-active="!item.children && (item.value ?? item.label) === active ? '' : undefined"
        @click="item.children ? toggle(i) : select(item.value ?? item.label, item)"
      >
        <span class="bm-head-label">{{ item.label }}</span>
        <span v-if="item.children" class="bm-chevron" aria-hidden="true"></span>
      </button>

      <div v-if="item.children" class="bm-fold">
        <div class="bm-fold-inner">
          <div class="bm-rows" :style="{ height: `${PAD * 2 + item.children.length * rowHeight}px` }">
            <svg class="bm-lines" :width="indent" :height="PAD * 2 + item.children.length * rowHeight" aria-hidden="true">
              <path class="bm-line" :d="trunkPath(item.children.length)" />
              <path v-for="(kid, k) in item.children" :key="`line-${kid.value}`" class="bm-line" :d="branch(k)" />
              <path
                v-for="(kid, k) in item.children"
                :key="`reach-${kid.value}`"
                class="bm-reach"
                :d="reach(k)"
                :style="{
                  strokeDasharray: length(k),
                  strokeDashoffset: kid.value === active ? 0 : length(k)
                }"
              />
            </svg>

            <button
              v-for="kid in item.children"
              :key="kid.value"
              type="button"
              class="bm-item"
              :aria-current="kid.value === active ? 'true' : undefined"
              :data-active="kid.value === active ? '' : undefined"
              :tabindex="open.has(i) ? 0 : -1"
              @click="select(kid.value, kid)"
            >
              <span v-if="kid.icon" class="bm-icon" aria-hidden="true">
                <HugeiconsIcon v-if="isIconData(kid.icon)" :icon="kid.icon" :size="16" :stroke-width="1.8" />
                <component :is="kid.icon" v-else />
              </span>
              <span class="bm-label">{{ kid.label }}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.bm-nav {
  position: relative;
  display: flex;
  flex-direction: column;
  width: fit-content;
  max-width: min(var(--bm-w), 100%);
  padding-left: 14px;
  font-family: inherit;
  font-size: var(--bm-font);
  line-height: 1.2;
  color: var(--bm-ink);
}

.bm-nav::before {
  content: '';
  position: absolute;
  top: 8px;
  bottom: 0;
  left: 0;
  width: 2px;
  border-radius: 1px;
  background: linear-gradient(to bottom, var(--bm-line) 0%, var(--bm-line) 55%, transparent 100%);
}

.bm-marker {
  position: absolute;
  top: -1px;
  left: 0;
  z-index: 1;
  width: 2px;
  height: 16px;
  border-radius: 1px;
  background: var(--bm-accent);
  opacity: 0;
  transition: top 220ms cubic-bezier(0.23, 1, 0.32, 1), opacity 150ms ease;
}

.bm-marker[data-on] {
  opacity: 1;
}

.bm-section {
  display: flex;
  flex-direction: column;
}

.bm-head {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  padding: 9px 0;
  border: 0;
  background: transparent;
  font-family: inherit;
  font-size: calc(var(--bm-font) + 1px);
  font-weight: 500;
  text-align: left;
  color: var(--bm-muted);
  cursor: pointer;
  outline: none;
  transition: color 200ms ease;
  -webkit-tap-highlight-color: transparent;
}

/* 分组标题右侧的折叠指示（比原版多加的一点可用性，样式仍是同一套线宽/颜色） */
.bm-chevron {
  width: 6px;
  height: 6px;
  margin-left: 2px;
  border-right: 1.5px solid currentColor;
  border-bottom: 1.5px solid currentColor;
  transform: rotate(-45deg);
  opacity: 0.55;
  transition: transform var(--bm-fold) cubic-bezier(0.23, 1, 0.32, 1);
}

.bm-section[data-open] .bm-chevron {
  transform: rotate(45deg);
}

.bm-head:hover,
.bm-section[data-open] .bm-head,
.bm-head[data-active] {
  color: var(--bm-ink);
}

.bm-fold {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows var(--bm-fold) cubic-bezier(0.23, 1, 0.32, 1);
}

.bm-section[data-open] .bm-fold {
  grid-template-rows: 1fr;
}

.bm-fold-inner {
  min-height: 0;
  overflow: hidden;
}

.bm-rows {
  position: relative;
  box-sizing: border-box;
  padding: 6px 0;
}

.bm-lines {
  position: absolute;
  top: 0;
  left: 0;
  overflow: visible;
  opacity: 0;
  pointer-events: none;
  transition: opacity 200ms ease;
}

.bm-section[data-open] .bm-lines {
  opacity: 1;
  transition: opacity 250ms ease 100ms;
}

.bm-line {
  fill: none;
  stroke: var(--bm-line);
  stroke-width: var(--bm-line-w);
  stroke-linecap: round;
  stroke-linejoin: round;
}

.bm-reach {
  fill: none;
  stroke: var(--bm-accent);
  stroke-width: var(--bm-line-w);
  stroke-linecap: round;
  stroke-linejoin: round;
  transition: stroke-dashoffset var(--bm-draw) cubic-bezier(0.23, 1, 0.32, 1);
}

.bm-item {
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
  height: var(--bm-row);
  margin: 0;
  padding: 0 0 0 var(--bm-indent);
  border: 0;
  background: transparent;
  font-family: inherit;
  font-size: inherit;
  text-align: left;
  color: var(--bm-muted);
  cursor: pointer;
  outline: none;
  transition: color 200ms ease;
  -webkit-tap-highlight-color: transparent;
}

.bm-item:hover {
  color: var(--bm-ink);
}

.bm-item[data-active] {
  color: var(--bm-accent);
  font-weight: 500;
}

/* 悬停时标签轻微右移，给侧栏一点动感 */
.bm-item .bm-label {
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.bm-item:hover .bm-label {
  transform: translateX(2px);
}

.bm-icon {
  display: inline-flex;
  flex: none;
}

.bm-head-label {
  white-space: nowrap;
}

.bm-label {
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (prefers-reduced-motion: reduce) {
  .bm-fold,
  .bm-reach,
  .bm-marker {
    transition: none;
  }
}
</style>
