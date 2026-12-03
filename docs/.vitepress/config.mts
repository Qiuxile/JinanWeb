import { defineConfig } from 'vitepress'
import { fileURLToPath } from 'node:url'

const REPO = 'https://github.com/Qiuxile/JinanWeb'

/**
 * Vite 依赖预构建缓存的存放位置。
 *
 * 默认在 docs/.vitepress/cache。放到仓库根目录下，是因为某些安全软件/沙箱会把
 * 「位于 node_modules 里的可执行文件」限制为只能写入被它授权的目录，
 * 而 docs/ 目录一旦权限被改坏，esbuild 就无法写入缓存，dev 会直接启动失败。
 * 缓存是可丢弃的，放在根目录不影响构建产物。
 */
const cacheDir = fileURLToPath(new URL('../../.vite-cache/', import.meta.url))

export default defineConfig({
  lang: 'zh-CN',
  title: 'Jinan',
  titleTemplate: ':title · Jinan',
  description:
    'Jinan —— 优雅的知识库 & 开发指南。收录 C、C++、Python、Go、Rust 中文教程，AI / 智能开发专题，以及精挑细选的工具推荐。',

  cacheDir,
  cleanUrls: false,
  lastUpdated: true,
  metaChunk: true,

  head: [
    // 首屏就套用侧边栏的收起状态，避免先展开再收起的闪动
    [
      'script',
      {},
      `try{if(localStorage.getItem('jinan-sidebar-collapsed')==='1')document.documentElement.classList.add('vb-sidebar-collapsed')}catch(e){}`
    ],
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
    ['link', { rel: 'apple-touch-icon', href: '/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#111111' }],
    ['meta', { name: 'author', content: 'Qiuxile' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: 'Jinan' }],
    ['meta', { name: 'twitter:card', content: 'summary' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
    ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
    [
      'link',
      {
        rel: 'stylesheet',
        href: 'https://fonts.googleapis.com/css2?family=Geist:wght@300..700&family=Geist+Mono:wght@400..600&display=swap'
      }
    ]
  ],

  markdown: {
    // 教程里以代码为主，关闭行号可以让复制更干净
    lineNumbers: false,
    image: { lazyLoading: true }
  },

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Jinan',

    nav: [
      { text: '首页', link: '/' },
      {
        text: '语言教程',
        items: [
          { text: 'Python', link: '/Python/Python教程' },
          { text: 'C', link: '/C/C教程' },
          { text: 'C++（Primer Plus 笔记）', link: '/C++/CppHome' },
          { text: 'Go', link: '/Go/Go教程' },
          { text: 'Rust', link: '/Rust/Rust教程' },
          { text: 'Godot（游戏开发）', link: '/Godot/Godot教程' }
        ]
      },
      { text: 'AI / 智能开发', link: '/AI/AI教程', activeMatch: '^/AI/' },
      {
        text: 'Jinan 推荐',
        activeMatch: '^/JinanRec/',
        items: [
          { text: '推荐首页', link: '/JinanRec/Jinan推荐' },
          { text: 'HotKey 热键工具', link: '/JinanRec/HotKey' },
          { text: 'Vibe Coding 工具', link: '/AI/Vibe Coding工具推荐' }
        ]
      }
    ],

    sidebar: {
      '/Python/': [
        {
          text: 'Python',
          items: [
            { text: '教程总览', link: '/Python/Python教程' },
            { text: '基础语法', link: '/Python/Python基础语法' },
            { text: '数据类型', link: '/Python/Python数据类型' },
            { text: '函数', link: '/Python/Python函数' },
            { text: '面向对象', link: '/Python/Python面向对象' }
          ]
        }
      ],
      '/C/': [
        {
          text: 'C 语言',
          items: [
            { text: '教程总览', link: '/C/C教程' },
            { text: '基础语法', link: '/C/C基础语法' },
            { text: '指针', link: '/C/C指针' },
            { text: '结构体', link: '/C/C结构体' },
            { text: '文件操作', link: '/C/C文件操作' }
          ]
        }
      ],
      '/C++/': [
        {
          text: 'C++ Primer Plus 笔记',
          items: [{ text: '开始阅读', link: '/C++/CppHome' }]
        },
        {
          text: '第一部分 · 基础',
          collapsed: false,
          items: [
            { text: '第 1 章 预备知识', link: '/C++/ch01-preparation' },
            { text: '第 2 章 开始学习 C++', link: '/C++/ch02-getting-started' },
            { text: '第 3 章 处理数据', link: '/C++/ch03-data' },
            { text: '第 4 章 复合类型', link: '/C++/ch04-compound' },
            { text: '第 5 章 循环和关系表达式', link: '/C++/ch05-loop' },
            { text: '第 6 章 分支语句和逻辑运算符', link: '/C++/ch06-branch' }
          ]
        },
        {
          text: '第二部分 · 函数与模块',
          collapsed: true,
          items: [
            { text: '第 7 章 函数', link: '/C++/ch07-function' },
            { text: '第 8 章 函数探幽', link: '/C++/ch08-function-advanced' },
            { text: '第 9 章 内存模型和名称空间', link: '/C++/ch09-memory' }
          ]
        },
        {
          text: '第三部分 · 面向对象',
          collapsed: true,
          items: [
            { text: '第 10 章 对象和类', link: '/C++/ch10-class' },
            { text: '第 11 章 使用类', link: '/C++/ch11-class-use' },
            { text: '第 12 章 类和动态内存分配', link: '/C++/ch12-dynamic' },
            { text: '第 13 章 类继承', link: '/C++/ch13-inheritance' },
            { text: '第 14 章 代码重用', link: '/C++/ch14-reuse' }
          ]
        },
        {
          text: '第四部分 · 高级主题',
          collapsed: true,
          items: [
            { text: '第 15 章 友元、异常和其他', link: '/C++/ch15-friends' },
            { text: '第 16 章 string 类和 STL', link: '/C++/ch16-stl' },
            { text: '第 17 章 输入、输出和文件', link: '/C++/ch17-io' },
            { text: '第 18 章 探讨 C++ 新标准', link: '/C++/ch18-new' }
          ]
        },
        {
          text: '附录',
          collapsed: true,
          items: [
            { text: '附录 A 计数系统', link: '/C++/appendix-a' },
            { text: '附录 B C++ 保留字', link: '/C++/appendix-b' },
            { text: '附录 C ASCII 字符集', link: '/C++/appendix-c' },
            { text: '附录 D 运算符优先级', link: '/C++/appendix-d' },
            { text: '附录 E 其他运算符', link: '/C++/appendix-e' },
            { text: '附录 F 模板类 string', link: '/C++/appendix-f' },
            { text: '附录 G STL 方法和函数', link: '/C++/appendix-g' },
            { text: '附录 H 精选读物和网上资源', link: '/C++/appendix-h' },
            { text: '附录 I 转换为 ISO 标准 C++', link: '/C++/appendix-i' },
            { text: '附录 J 复习题答案', link: '/C++/appendix-j' }
          ]
        }
      ],
      '/Go/': [
        {
          text: 'Go 语言',
          items: [
            { text: '教程总览', link: '/Go/Go教程' },
            { text: '基础语法', link: '/Go/Go基础语法' },
            { text: '并发编程', link: '/Go/Go并发' },
            { text: '网络编程', link: '/Go/Go网络' },
            { text: '命令行：Cobra', link: '/Go/Go命令行' }
          ]
        }
      ],
      '/Rust/': [
        {
          text: 'Rust',
          items: [
            { text: '教程总览', link: '/Rust/Rust教程' },
            { text: '基础语法', link: '/Rust/Rust基础语法' },
            { text: '所有权', link: '/Rust/Rust所有权' },
            { text: '借用', link: '/Rust/Rust借用' },
            { text: '生命周期', link: '/Rust/Rust生命周期' }
          ]
        }
      ],
      '/AI/': [
        {
          text: 'AI / 智能开发',
          items: [
            { text: '教程总览', link: '/AI/AI教程' },
            { text: '机器学习', link: '/AI/机器学习' },
            { text: '深度学习', link: '/AI/深度学习' },
            { text: '自然语言处理', link: '/AI/自然语言处理' },
            { text: '计算机视觉', link: '/AI/计算机视觉' }
          ]
        },
        {
          text: 'Vibe Coding 工具推荐',
          items: [{ text: 'Vibe Coding 工具推荐', link: '/AI/Vibe Coding工具推荐' }]
        }
      ],
      '/Godot/': [
        {
          text: 'Godot 游戏开发',
          items: [
            { text: '教程总览', link: '/Godot/Godot教程' },
            { text: '关于本教程', link: '/Godot/关于/前言' }
          ]
        }
      ],
      '/JinanRec/': [
        {
          text: 'Jinan 推荐',
          items: [
            { text: '推荐首页', link: '/JinanRec/Jinan推荐' },
            { text: 'Tr 终端翻译', link: '/JinanRec/Tr' },
            { text: 'HotKey 热键工具', link: '/JinanRec/HotKey' }
          ]
        },
        {
          text: '相关',
          items: [{ text: 'Vibe Coding 工具', link: '/AI/Vibe Coding工具推荐' }]
        }
      ],
      '/': [
        {
          text: '快速开始',
          items: [
            { text: 'Python 教程', link: '/Python/Python教程' },
            { text: 'C 语言教程', link: '/C/C教程' },
            { text: 'C++ Primer Plus 笔记', link: '/C++/CppHome' },
            { text: 'Go 教程', link: '/Go/Go教程' },
            { text: 'Rust 教程', link: '/Rust/Rust教程' },
            { text: 'Godot 游戏开发', link: '/Godot/Godot教程' },
            { text: 'AI / 智能开发', link: '/AI/AI教程' },
            { text: 'Jinan 推荐', link: '/JinanRec/Jinan推荐' }
          ]
        }
      ]
    },

    outline: { level: [2, 3], label: '本页目录' },
    docFooter: { prev: '上一篇', next: '下一篇' },
    lastUpdated: {
      text: '最后更新',
      formatOptions: { dateStyle: 'medium', timeStyle: 'short' }
    },
    returnToTopLabel: '回到顶部',
    sidebarMenuLabel: '目录',
    darkModeSwitchLabel: '主题',
    lightModeSwitchTitle: '切换到浅色模式',
    darkModeSwitchTitle: '切换到深色模式',
    externalLinkIcon: true,

    editLink: {
      pattern: `${REPO}/edit/main/docs/:path`,
      text: '在 GitHub 上编辑此页'
    },

    socialLinks: [{ icon: 'github', link: REPO }],

    footer: {
      message: '基于 VitePress 构建 · 内容采用 CC BY 4.0 许可',
      copyright: '© 2026 Jinan'
    },

    notFound: {
      title: '页面不存在',
      quote: '这份文档可能已经移动或改名了。可以去首页按分类找找，或者用右上角的搜索。',
      linkLabel: '返回首页',
      linkText: '回到首页'
    },

    search: {
      provider: 'local',
      options: {
        detailedView: true,
        translations: {
          button: {
            buttonText: '搜索文档',
            buttonAriaLabel: '搜索文档'
          },
          modal: {
            noResultsText: '没有找到相关结果',
            resetButtonTitle: '清除查询条件',
            backButtonTitle: '返回',
            displayDetails: '显示详情',
            footer: {
              selectText: '选择',
              selectKeyAriaLabel: '回车',
              navigateText: '切换',
              navigateUpKeyAriaLabel: '向上',
              navigateDownKeyAriaLabel: '向下',
              closeText: '关闭',
              closeKeyAriaLabel: 'Esc'
            }
          }
        },
        miniSearch: {
          searchOptions: {
            fuzzy: 0.2,
            prefix: true,
            boost: { title: 4, text: 2, titles: 1 }
          }
        }
      }
    }
  }
})
