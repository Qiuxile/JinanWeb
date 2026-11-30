# 贡献指南

感谢你愿意帮 Jinan 变得更好。这份指南说明**怎么改**、**改完怎么验证**，以及**风格上的一些约定**。

## 三种常见贡献

### 1. 修正错误（错别字、代码跑不通、说法过时）

直接改对应的 `.md` 文件即可，不需要动配置。如果涉及 C++ 章节，注意保持「本章内容 → 正文 → 总结/编程练习」的结构。

### 2. 补充现有页面的内容

在对应文件里追加小节，建议遵守现有写法：

- 每节开头用一句话说清「这节解决什么问题」
- 概念先给结论，再给示例代码，最后给常见坑
- 代码块标注语言，能跑通再贴

### 3. 新增一篇文档

1. 在对应目录创建 `内容名.md`，例如 `docs/Python/Python异步编程.md`
2. 文件开头加 frontmatter：

   ```yaml
   ---
   title: Python 异步编程
   description: 一句话说明这篇讲什么，会用于搜索结果与页面 meta。
   ---
   ```

3. 正文只写一个 H1（与 title 一致），后续用 `##` / `###` 分层
4. 在 `docs/.vitepress/config.mts` 的对应 `sidebar` 分组里加一行链接
5. 如果它是某个系列的一部分，回到该系列的教程总览页，把新页面补进「本系列目录」表格
6. 如果值得放到首页，在 `docs/index.md` 对应分类里加一张卡片（注意 `href` 带 `.html`）

## 样式约定

站点视觉参考 [vue-bits.dev](https://vue-bits.dev/)。页面内容里**不要写内联 `<style>`**，样式统一放 `docs/.vitepress/theme/style.css`：

- 配色、圆角、字体是文件顶部的 CSS 变量（`--vb-*` 自定义、`--vp-*` 映射给 VitePress），需要新颜色时先加变量再用
- 需要交互逻辑时写 Vue 组件放 `docs/.vitepress/theme/components/`，在 `theme/index.ts` 里全局注册（例如首页打字动画 `HelloTyping.vue`）
- 侧边栏由 `components/BranchedMenu.vue`（Vue Bits）+ `components/SidebarNav.vue` 渲染，**条目内容只改 `config.mts` 的 `sidebar`**：一个分组渲染成一个可折叠的分支，只有一个条目的分组会直接变成叶子链接；不要再给 `.VPSidebarItem` 写样式（默认列表已隐藏）
- 首页「推荐工具」用 `components/AnimatedList.vue`（Vue Bits），列表数据在 `components/ToolsIndex.vue` 的 `TOOLS` 里；新增工具时在那里补一条（`icon` / `name` / `description` / `meta` / `href`，外链加 `external: true`）
- 滚动进场由 `theme/motion.ts` 自动完成：它会给页面里的标题、表格、代码块、卡片打上 `data-motion`，**不要在 Markdown 里手动加 opacity/transform 动画**，否则会和这套逻辑打架；需要新元素参与动画时，在 `motion.ts` 的 `SELECTOR` 里加选择器即可
- 首页可复用类名：`.vb-hero`、`.vb-title`、`.vb-btn`（`--primary` 变体）、`.vb-grid`、`.vb-card`、`.vb-pill`、`.vb-section-head`、`.vb-kicker`
- 通用线性图标用 `#22c55e` 描边，语言 / 引擎图标保留品牌色，放在 `docs/public/icons/`
- 新增交互效果要兼顾 `prefers-reduced-motion`，并确认深色 / 浅色两种模式都正常

## 链接与路径约定

| 场景 | 写法 |
| --- | --- |
| 同目录文档 | `[标题](./其他文档.md)` |
| 站内绝对路径 | `[标题](/C++/ch01-preparation)` |
| 路径含空格 | `[标题](</AI/Vibe Coding工具推荐>)` |
| 手写 HTML 里的链接 | `href="/Python/Python教程.html"`（必须带 `.html`） |
| 外部链接 | 正常写 `https://…`，会自动加外链图标 |

> 本站未开启 `cleanUrls`，产物是 `.html` 文件。Markdown 链接会被自动转换，手写 HTML 不会。

## 代码块约定

- 语言标注必须正确：`cpp`、`c`、`python`、`go`、`rust`、`bash`、`json`、`yaml`、`gdscript`
- 目录树、流程图、公式推导用 `text`
- 不写行号（`markdown.lineNumbers` 已关闭，方便复制）
- 示例代码尽量完整可运行，省略部分用注释说明

## 提交前检查

```bash
npm run check:links   # 内链检查，含首页手写 HTML
npm run build         # 确认能构建通过
# 或者一步到位
npm run verify
```

`check:links` 会把「指向不存在页面的链接」直接列出来——首页卡片、侧边栏之外的手写链接都覆盖到了。

## 提交信息

建议用简短的前缀式写法：

```text
docs: 补充 Rust 生命周期示例
docs(c++): 修正第 12 章代码笔误
feat(home): 首页卡片增加 C++ 篇数标签
fix(link): 修复首页 Godot 死链
```

## 许可

提交内容即表示同意以 CC BY 4.0 协议发布（站点代码与脚本为 MIT）。
