import DefaultTheme from 'vitepress/theme'
import './style.css'
import Layout from './Layout.vue'
import HelloTyping from './components/HelloTyping.vue'
import ToolsIndex from './components/ToolsIndex.vue'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    app.component('HelloTyping', HelloTyping)
    app.component('ToolsIndex', ToolsIndex)
  }
}
