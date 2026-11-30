import { defineConfig } from 'vitepress'
// 站点内容在 docs/ 下，这里只把根目录的默认构建（`npx vitepress build`，
// 例如 Cloudflare Pages 的 VitePress 预设）指到正确的位置。
import base from '../docs/.vitepress/config.mts'

export default defineConfig({
  ...base,
  srcDir: 'docs',
  outDir: '.vitepress/dist'
})
