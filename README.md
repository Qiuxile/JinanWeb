# Jinan

> 优雅的知识库 & 开发指南 —— 一个基于 [VitePress](https://vitepress.dev/) 的中文编程学习站。

仓库地址：<https://github.com/Qiuxile/JinanWeb>

## 内容地图

| 板块 | 入口 | 说明 |
| --- | --- | --- |
| C++ | [C++ Primer Plus 笔记](docs/C++/CppHome.md) | 全书 18 章 + 10 篇附录，站内体量最大的一块 |
| Python | [Python 教程](docs/Python/Python教程.md) | 5 篇：基础语法、数据类型、函数、面向对象 |
| C | [C 语言教程](docs/C/C教程.md) | 5 篇：基础语法、指针、结构体、文件操作 |
| Go | [Go 教程](docs/Go/Go教程.md) | 4 篇：基础语法、并发、网络编程 |
| Rust | [Rust 教程](docs/Rust/Rust教程.md) | 5 篇：基础语法、所有权、借用、生命周期 |
| Godot | [Godot 4 入门](docs/Godot/Godot教程.md) | 节点与场景、GDScript、第一个 2D 项目 |
| AI | [AI / 智能开发](docs/AI/AI教程.md) | 机器学习、深度学习、NLP、计算机视觉、Vibe Coding |
| Jinan 推荐 | [推荐首页](docs/JinanRec/Jinan推荐.md) | 工具推荐，含 HotKey 的完整使用说明 |

## 快速开始

需要 Node.js **18.18+**（推荐 20 / 22 LTS）。

```bash
npm install     # 安装依赖
npm run dev     # 本地开发，默认 http://localhost:3000
```

| 命令 | 作用 |
| --- | --- |
| `npm run dev` | 启动开发服务器（3000 端口），支持热更新 |
| `npm run dev:5173` | 用 Vite 默认的 5173 端口启动（端口被系统保留时不要用） |
| `npm run build` | 构建静态站点到 `.vitepress/dist` |
| `npm run preview` | 预览构建产物（3001 端口） |
| `npm run check:links` | 检查文档内链（含首页手写 HTML 里的链接） |
| `npm run verify` | 内链检查 + 构建，提交前跑一遍 |

> 站点内容在 `docs/`，但根目录的 `.vitepress/` 有两个只做转发的文件：
>
> - `config.mts`：把 `srcDir` 指向 `docs`、`outDir` 指向 `.vitepress/dist`
> - `theme/index.ts`：把 `docs/.vitepress/theme` 转出去（VitePress 只从**根目录**的 `.vitepress/theme` 找主题，少了它就会退回默认主题）
>
> 所以 `npx vitepress build`（不带参数，Cloudflare Pages / Vercel 的默认探测命令）和 `npm run build` 产物完全一致，都在 `.vitepress/dist`。改配置 / 主题仍然只改 `docs/` 下的文件。

## 目录结构

```text
.
├─ .vitepress/
│  ├─ config.mts          # 转发：srcDir → docs，outDir → .vitepress/dist
│  └─ theme/index.ts      # 转发：根目录构建时指向 docs 里的真实主题
├─ docs/
│  ├─ .vitepress/
│  │  ├─ config.mts        # 导航、侧边栏数据、搜索、页脚等站点配置
│  │  └─ theme/
│  │     ├─ style.css      # 设计令牌与全站样式
│  │     ├─ Layout.vue     # 把 BranchedMenu 挂进侧边栏插槽
│  │     ├─ motion.ts      # 滚动进场 / 路由切换动效
│  │     └─ components/    # HelloTyping / BranchedMenu / SidebarNav / AnimatedList / ToolsIndex
│  ├─ public/              # 静态资源（favicon、logo、图标）
│  ├─ index.md             # 首页（hero + 分类卡片 + 打字动画）
│  ├─ C/ C++/ Python/ …    # 各语言教程，按目录分侧边栏
│  └─ AI/ Godot/ JinanRec/ # 专题与推荐栏目
├─ scripts/check-links.mjs # 内链检查脚本
├─ package.json
└─ README.md
```

## 写作约定

新增或修改文档前，请先看 [CONTRIBUTING.md](CONTRIBUTING.md)。几条硬性要求：

1. 每个页面**只有一个 H1**，且与文件名语义一致。
2. 代码块必须标注语言（`cpp` / `python` / `bash` / `gdscript` / `text`），目录树与流程图用 `text`。
3. 站内链接用 Markdown 语法；**路径里含空格时必须用尖括号**，例如 `[标题](</AI/Vibe Coding工具推荐>)`。
4. 首页等手写 HTML 中的 `href` 要带 `.html` 后缀（本站未开启 `cleanUrls`）。
5. 新增页面后同步更新 `config.mts` 的侧边栏，运行 `npm run check:links` 确认没有死链。

## 部署

构建产物是纯静态文件，可直接托管到任意静态服务：

```bash
npm run build
# 产物：.vitepress/dist
```

> **别用 `vitepress build docs`**：那样会把站点根设成 `docs`，产物落到 `docs/.vitepress/dist`，和主流平台的默认配置对不上。统一走 `npm run build`（等价于根目录的 `npx vitepress build`）。

### Cloudflare Pages

| 配置项 | 值 |
| --- | --- |
| 框架预设 | VitePress（或 None） |
| 构建命令 | `npm run build`（`npx vitepress build` 也行） |
| 输出目录 | `.vitepress/dist` |
| 根目录 | 仓库根（留空） |
| Node 版本 | 18.18+（建议 20 / 22） |

之前的构建失败就是这里用了 `npx vitepress build` 但站点内容在 `docs/`——根目录的 `.vitepress/config.mts` 已经把 `srcDir` 指向 `docs`，现在默认命令也能正确构建。

### 其它平台

- **Vercel / Netlify**：构建命令 `npm run build`，输出目录 `.vitepress/dist`。
- **GitHub Pages 项目路径**（`https://<user>.github.io/JinanWeb/`）：在 `docs/.vitepress/config.mts` 里加 `base: '/JinanWeb/'`，否则静态资源 404。

## 主题与设计

视觉参考 [vue-bits.dev](https://vue-bits.dev/)：近黑底色（`#111`）、青柠绿强调色（`#7cff67`）、细边框卡片、等宽字体点缀。

- 所有颜色 / 圆角 / 字体都在 `docs/.vitepress/theme/style.css` 顶部的变量里：`--vb-*` 是自定义令牌，`--vp-*` 映射给 VitePress。换配色只改这一块。
- 首页用到的类名：`.vb-hero`、`.vb-title`（`.vb-hl` 是渐变高亮）、`.vb-btn`、`.vb-grid`、`.vb-card`、`.vb-pill`、`.vb-section-head`。
- 图标在 `docs/public/icons/`：通用线性图标统一 `#22c55e` 描边，语言 / 引擎图标保留品牌色。
- 侧边栏是 [Vue Bits](https://vue-bits.dev/) 的 **BranchedMenu**（`components/BranchedMenu.vue`）：线框树、分支曲线、当前页高亮。数据仍来自 `config.mts` 的 `sidebar`，由 `SidebarNav.vue` 转换成菜单结构并接管路由跳转；VitePress 默认的分组列表已在 CSS 里隐藏。
- 首页「推荐工具」是 Vue Bits 的 **AnimatedList**（`components/AnimatedList.vue`）：滚动进入时逐行弹出、跟随选中的描边环、键盘上下键导航。条目与跳转目标写在 `components/ToolsIndex.vue` 的 `TOOLS` 数组里（站内链接走 router，外部仓库用 `window.open`）。
- 全站动效在 `theme/motion.ts`：内容块滚动进场（IntersectionObserver + `data-motion` / `is-in`）、路由切换时整页轻浮入场；由 `Layout.vue` 在挂载与路由变化时触发。没有 JS 时不会有元素被隐藏，`prefers-reduced-motion` 下全部关闭。
- 首页右侧的代码窗口是 `docs/.vitepress/theme/components/HelloTyping.vue`：循环敲出 C++ / Python / Rust / Go / JS / GDScript 的 hello world，`prefers-reduced-motion` 下只静态显示第一段。
- 深浅两种模式都做了适配，改完样式请各看一遍（`prefers-reduced-motion` 也已处理）。

## 故障排查

### `npm run dev` 报 `listen EACCES: permission denied ::1:5173`

**5173 被 Windows 占住了**，不是代码也不是依赖问题。装了 WSL2 / Docker Desktop / Hyper-V 的机器上，系统会预留一大段动态端口，落在里面的端口谁绑都报 `EACCES`（有时是 `WSAEACCES` / 10013）。

查证：

```powershell
netsh int ipv4 show excludedportrange protocol=tcp
netsh int ipv6 show excludedportrange protocol=tcp
```

如果 `5173` 落在某个 `Start–End` 区间里（例如 `5158–5257`），就是它。`npm run dev` 已经改用 **3000** 端口，`npm run preview` 用 **3001**，都在这类保留段之外；想用 5173 可以 `npm run dev:5173`，但要先腾出这个端口。

三种解法：

1. **换端口**（推荐）：`npm run dev -- --port 4000`，或改 `package.json` 里 `dev` 脚本的 `--port`。
2. **释放保留段**（管理员 PowerShell，重启后可能复发）：
   ```powershell
   net stop winnat
   net start winnat
   ```
3. **永久固定端口**（管理员）：用 `netsh int ipv4 add excludedportrange protocol=tcp startport=5173 numberofports=1` 先把端口登记成"保留给应用"，再重启 winnat 后即可绑定。

> 判断要点：报错是 `EACCES` 且 `Get-NetTCPConnection -LocalPort 5173` 查不到占用者 —— 那就是系统保留，不是别的程序在跑。

### `npm run dev` 报 `Failed to write to output file ... Access is denied`

这是**环境权限问题**，与项目代码无关。已定位的事实：

- 只有 `dev` 失败，`npm run build` / `npm run preview` 正常。因为 dev 需要 `esbuild` 预构建依赖并写缓存，而 build 走 Rollup，由 Node 直接写文件。
- 本机的安全软件 / 沙箱会限制「位于 `node_modules` 里的可执行文件」只能写入被授权的目录。本仓库的 `docs/` 目录曾丢失这项授权（所有者变成了 `Administrators`），于是 esbuild 写不进 `docs/.vitepress/cache`。
- 判断方法：把 `node_modules\@esbuild\win32-x64\esbuild.exe` 复制到别处运行同样的打包命令，能成功；在原位置运行则被拒。用 PowerShell / Node 手动写同一个文件也完全正常。

处理办法：

1. **当前已生效的方案**：Vite 依赖缓存已改到仓库根目录的 `.vite-cache/`（见 `config.mts` 的 `cacheDir`），直接 `npm run dev` 即可。
2. **想恢复默认缓存位置**：在**管理员** PowerShell 里修复 `docs` 目录权限，让它重新继承工作区授权：

   ```powershell
   icacls "C:\Studio\Project\JinanWeb\docs" /reset /T /C /Q
   ```

   然后删掉 `config.mts` 里的 `cacheDir` 一行即可。
3. **临时绕过**（无热更新）：`npm run build && npm run preview`，改完文档重新 build 再刷新。

## 许可

- 文档内容：CC BY 4.0
- 站点代码与脚本：MIT
