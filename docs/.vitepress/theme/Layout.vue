<script setup lang="ts">
import { nextTick, onMounted, watch } from 'vue'
import { useRoute } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import SidebarNav from './components/SidebarNav.vue'
import { replayPageTransition, revealContent, startMotion } from './motion'

const { Layout } = DefaultTheme
const route = useRoute()

function run() {
  replayPageTransition()
  revealContent()
}

onMounted(async () => {
  startMotion()
  await nextTick()
  requestAnimationFrame(run)
})

watch(
  () => route.path,
  async () => {
    await nextTick()
    requestAnimationFrame(run)
  }
)
</script>

<template>
  <Layout>
    <template #sidebar-nav-before>
      <SidebarNav />
    </template>
  </Layout>
</template>
