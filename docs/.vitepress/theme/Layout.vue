<script setup lang="ts">
import { nextTick, onMounted, watch } from 'vue'
import { useRoute } from 'vitepress'
import DefaultTheme from 'vitepress/theme'
import SidebarNav from './components/SidebarNav.vue'
import PageOutline from './components/PageOutline.vue'
import SidebarToggle from './components/SidebarToggle.vue'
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
    <template #nav-bar-content-before>
      <SidebarToggle />
    </template>
    <template #sidebar-nav-before>
      <SidebarNav />
    </template>
    <template #aside-outline-before>
      <PageOutline />
    </template>
  </Layout>
</template>
