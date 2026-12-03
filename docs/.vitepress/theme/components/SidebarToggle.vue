<script setup lang="ts">
import { onMounted, ref } from 'vue'

/**
 * 侧边栏收起 / 展开按钮（只在桌面端出现）
 * 状态写在 <html> 的 .vb-sidebar-collapsed 上，并持久化到 localStorage；
 * 首屏由 config.mts 里的内联脚本提前套用，避免闪一下再收起。
 */

const STORAGE_KEY = 'jinan-sidebar-collapsed'
const collapsed = ref(false)

function apply(value: boolean) {
  collapsed.value = value
  document.documentElement.classList.toggle('vb-sidebar-collapsed', value)
  try {
    localStorage.setItem(STORAGE_KEY, value ? '1' : '0')
  } catch {
    /* 隐私模式下忽略 */
  }
}

onMounted(() => {
  collapsed.value = document.documentElement.classList.contains('vb-sidebar-collapsed')
})
</script>

<template>
  <button
    type="button"
    class="vb-sb-toggle"
    :data-collapsed="collapsed ? '' : undefined"
    :aria-expanded="collapsed ? 'false' : 'true'"
    :title="collapsed ? '展开目录' : '收起目录'"
    :aria-label="collapsed ? '展开目录' : '收起目录'"
    @click="apply(!collapsed)"
  >
    <span class="vb-sb-toggle-icon" aria-hidden="true"></span>
  </button>
</template>
