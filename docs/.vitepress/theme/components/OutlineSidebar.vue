<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue'

/**
 * 大纲列表（移植自文章页的 OutlineSidebar）
 * 交互：指针靠近的条目向强调色过渡并轻微右移；当前项自动居中；点击回调下标。
 * 颜色统一走站点的 --vb-* 令牌（青柠绿）。
 */

interface OutlineItem {
  level: number
  text: string
}

const props = withDefaults(
  defineProps<{
    items: OutlineItem[]
    activeIndex?: number
    proximityRadius?: number
    maxShift?: number
    /** 列表超过容器高度时关掉"自动居中"，改由外层滚动 */
    autoCenter?: boolean
  }>(),
  {
    activeIndex: -1,
    proximityRadius: 96,
    maxShift: 8,
    autoCenter: true
  }
)

const emit = defineEmits<{
  select: [index: number]
}>()

const rootRef = ref<HTMLElement | null>(null)
const listRef = ref<HTMLElement | null>(null)
const effects = ref<number[]>([])
const shift = ref(0)

/** 让当前项尽量落在视口竖直中部；只向上推，且给底部留空间 */
function updateShift() {
  const list = listRef.value
  if (!list || !props.autoCenter) {
    shift.value = 0
    return
  }

  const index = props.activeIndex
  if (index < 0 || index >= props.items.length) {
    shift.value = 0
    return
  }

  const el = list.children[index] as HTMLElement | undefined
  if (!el) return

  const rawTop = list.getBoundingClientRect().top - shift.value
  const centerY = window.innerHeight / 2
  const elCenter = el.offsetTop + el.offsetHeight / 2

  let s = centerY - rawTop - elCenter
  s = Math.min(0, s)

  const bottomKeep = 120
  const minShift = bottomKeep - rawTop - list.offsetHeight
  if (s < minShift) s = minShift

  shift.value = Math.min(0, s)
}

function handleMove(e: PointerEvent) {
  const root = rootRef.value
  const list = listRef.value
  if (!root || !list) return

  const rootRect = root.getBoundingClientRect()
  const y = e.clientY - rootRect.top

  effects.value = props.items.map((_, i) => {
    const el = list.children[i] as HTMLElement | undefined
    if (!el) return 0
    const rect = el.getBoundingClientRect()
    const center = rect.top + rect.height / 2 - rootRect.top
    const p = Math.max(0, 1 - Math.abs(y - center) / props.proximityRadius)
    // smoothstep，接近时更柔和
    return p * p * (3 - 2 * p)
  })
}

function handleLeave() {
  effects.value = props.items.map(() => 0)
}

watch(() => props.activeIndex, () => nextTick(updateShift), { flush: 'post' })
watch(
  () => props.items.length,
  () => {
    effects.value = props.items.map(() => 0)
    nextTick(updateShift)
  },
  { flush: 'post' }
)

onMounted(() => {
  effects.value = props.items.map(() => 0)
  nextTick(updateShift)
})
</script>

<template>
  <nav
    ref="rootRef"
    class="vb-ol"
    :style="`--ol-shift:${maxShift}px`"
    @pointermove="handleMove"
    @pointerleave="handleLeave"
  >
    <ul ref="listRef" class="vb-ol-list" :style="{ transform: `translateY(${shift}px)` }">
      <li v-for="(item, i) in items" :key="i">
        <button
          type="button"
          class="vb-ol-item"
          :class="{ active: i === activeIndex }"
          :style="`--level:${Math.min(item.level - 1, 3)};--effect:${(effects[i] ?? 0).toFixed(3)}`"
          :title="item.text"
          @click="emit('select', i)"
        >
          <span class="vb-ol-label">{{ item.text }}</span>
        </button>
      </li>
    </ul>
  </nav>
</template>

<style scoped>
.vb-ol {
  position: relative;
  min-width: 0;
}

.vb-ol-list {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 2px;
  list-style: none;
  margin: 0;
  padding: 0;
  transition: transform 0.28s ease;
}

.vb-ol-item {
  position: relative;
  display: flex;
  align-items: baseline;
  gap: 7px;
  width: 100%;
  border: none;
  background: none;
  padding: 4px 0 4px calc(var(--level) * 10px);
  text-align: left;
  cursor: pointer;
  /* 靠近指针时由灰向青柠绿过渡 */
  color: color-mix(in srgb, var(--vb-accent) calc(var(--effect) * 100%), var(--vb-text-soft));
  transform: translateX(calc(var(--effect) * var(--ol-shift)));
  transition: color 0.16s ease, transform 0.16s ease;
}

.vb-ol-item:hover {
  color: var(--vb-text);
}

.vb-ol-item.active {
  color: var(--vb-accent);
  font-weight: 700;
}

.vb-ol-label {
  min-width: 0;
  font-family: var(--vp-font-family-mono);
  font-size: 11.5px;
  line-height: 1.4;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (prefers-reduced-motion: reduce) {
  .vb-ol-list,
  .vb-ol-item {
    transition: none;
  }
}
</style>
