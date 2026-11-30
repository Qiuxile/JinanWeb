// 根目录构建（`npx vitepress build`）时，VitePress 会去 <root>/.vitepress/theme 找主题。
// 站点真正的主题在 docs/.vitepress/theme，这里只做转发，保证根构建和 docs 构建产物一致。
import theme from '../../docs/.vitepress/theme/index'

export default theme
