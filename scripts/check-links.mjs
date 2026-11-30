#!/usr/bin/env node
/**
 * 文档内链检查
 *
 * VitePress 自带的死链检查只覆盖 Markdown 链接，首页这类手写 HTML 里的
 * <a href> / <img src> 是查不到的。本脚本把它们也一并纳入检查。
 *
 * 用法：npm run check:links
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DOCS = path.join(ROOT, 'docs')
const PUBLIC = path.join(DOCS, 'public')
const SKIP_DIRS = new Set(['node_modules', 'cache', 'dist', '.vitepress'])

/** @type {string[]} */
const files = []
/** @type {string[]} */
const assets = []

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const abs = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) walk(abs)
    } else if (entry.name.endsWith('.md')) {
      files.push(abs)
    }
  }
}

if (fs.existsSync(PUBLIC)) {
  const walkAssets = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const abs = path.join(dir, entry.name)
      if (entry.isDirectory()) walkAssets(abs)
      else assets.push('/' + path.relative(PUBLIC, abs).split(path.sep).join('/'))
    }
  }
  walkAssets(PUBLIC)
}

walk(DOCS)

// 站点路由：/foo/bar.html（cleanUrls 关闭）
const routes = new Set(['/index.html', '/'])
for (const abs of files) {
  const rel = path.relative(DOCS, abs).split(path.sep).join('/')
  const route = '/' + rel.replace(/\.md$/, '.html')
  routes.add(route)
  if (route === '/index.html') routes.add('/')
}
for (const a of assets) routes.add(a)

const problems = []
const seen = new Set()

/** 把相对路径解析成站点绝对路径 */
function resolveLink(rawLink, fromAbs) {
  let link = rawLink.trim()
  if (!link) return null
  if (/^(https?:|mailto:|tel:|data:|javascript:)/i.test(link)) return null
  if (link.startsWith('#')) return null

  link = link.split('#')[0].split('?')[0]
  if (!link) return null

  try {
    link = decodeURI(link)
  } catch {
    /* 保留原样 */
  }

  if (link.startsWith('/')) return link

  // 相对链接：foo.md / ./foo.md / ../foo.md
  const fromDir = path.dirname(fromAbs)
  const abs = path.resolve(fromDir, link)
  let rel = path.relative(DOCS, abs).split(path.sep).join('/')
  if (rel.startsWith('..')) return null // 指向 docs 之外，跳过
  return '/' + rel
}

function check(target, file, snippet) {
  if (!target) return
  const key = `${file}::${target}`
  if (seen.has(key)) return

  const candidates = new Set()
  if (target.endsWith('/')) {
    candidates.add(target + 'index.html')
  } else if (/\.[a-z0-9]+$/i.test(target)) {
    candidates.add(target)
    // .md 链接在站点里会变成 .html
    if (target.endsWith('.md')) candidates.add(target.replace(/\.md$/, '.html'))
  } else {
    candidates.add(target + '.html')
    candidates.add(target)
    candidates.add(target + '/index.html')
  }

  const ok = [...candidates].some((c) => routes.has(c) || routes.has(decodeURI(c)))
  if (!ok) {
    seen.add(key)
    problems.push({ file: path.relative(ROOT, file), target, snippet })
  }
}

for (const abs of files) {
  let text = fs.readFileSync(abs, 'utf8').replace(/\r\n/g, '\n')
  // 去掉代码块，避免示例里的“链接”被误报
  text = text.replace(/```[\s\S]*?```/g, '')
  text = text.replace(/`[^`\n]*`/g, '')

  const patterns = [
    /\[[^\]]*\]\((<[^>]+>|[^)\s]+)/g, // Markdown 链接
    /href="([^"]+)"/g, // 原始 HTML 链接
    /src="([^"]+)"/g // 原始 HTML 资源
  ]

  for (const re of patterns) {
    let m
    while ((m = re.exec(text)) !== null) {
      let raw = m[1]
      if (raw.startsWith('<') && raw.endsWith('>')) raw = raw.slice(1, -1)
      check(resolveLink(raw, abs), abs, raw)
    }
  }
}

if (problems.length === 0) {
  console.log(`✅ 内链检查通过：${files.length} 篇文档，未发现失效链接`)
  process.exit(0)
}

console.error(`❌ 发现 ${problems.length} 处失效链接：\n`)
for (const p of problems) {
  console.error(`  ${p.file}\n    -> ${p.target}`)
}
process.exit(1)
