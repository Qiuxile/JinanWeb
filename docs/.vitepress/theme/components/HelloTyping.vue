<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * 首页 Hero 里的「代码窗口」打字动画
 * 依次敲出不同语言的 hello world，打完停留一会儿再逐字删除，循环播放
 */

const SNIPPETS = [
  {
    label: 'hello.cpp',
    lines: [
      [['// hello, world', 'c']],
      [['#include ', 'k'], ['<iostream>', 's']],
      [],
      [['int ', 'k'], ['main', 'f'], ['() {']],
      [['  std::cout << '], ['"Hello, World!"', 's'], [';']],
      [['  ', ''], ['return', 'k'], [' 0;']],
      [['}']]
    ]
  },
  {
    label: 'hello.py',
    lines: [
      [['# hello, world', 'c']],
      [['def ', 'k'], ['main', 'f'], ['():']],
      [['    print('], ['"Hello, World!"', 's'], [')']],
      [],
      [['if ', 'k'], ['__name__ == ', ''], ['"__main__"', 's'], [':']],
      [['    main()']]
    ]
  },
  {
    label: 'hello.rs',
    lines: [
      [['// hello, world', 'c']],
      [['fn ', 'k'], ['main', 'f'], ['() {']],
      [['    println!('], ['"Hello, World!"', 's'], [');']],
      [['}']]
    ]
  },
  {
    label: 'hello.go',
    lines: [
      [['// hello, world', 'c']],
      [['package ', 'k'], ['main']],
      [],
      [['import ', 'k'], ['"fmt"', 's']],
      [],
      [['func ', 'k'], ['main', 'f'], ['() {']],
      [['    fmt.Println('], ['"Hello, World!"', 's'], [')']],
      [['}']]
    ]
  },
  {
    label: 'hello.js',
    lines: [
      [['// hello, world', 'c']],
      [['const ', 'k'], ['greet = () => '], ['"Hello, World!"', 's']],
      [['console'], ['.', ''], ['log', 'f'], ['(greet())']]
    ]
  },
  {
    label: 'hello.gd',
    lines: [
      [['# hello, world', 'c']],
      [['extends ', 'k'], ['Node']],
      [],
      [['func ', 'k'], ['_ready', 'f'], ['() -> '], ['void', 'k'], [':']],
      [['    print('], ['"Hello, World!"', 's'], [')']]
    ]
  }
]

const snippetIndex = ref(0)
const typed = ref(0)
const phase = ref('typing')

const current = computed(() => SNIPPETS[snippetIndex.value])

const segments = computed(() => {
  const out = []
  current.value.lines.forEach((line, lineIndex) => {
    if (lineIndex > 0) out.push({ text: '\n', cls: '' })
    for (const [text, cls] of line) {
      if (text) out.push({ text, cls: cls || '' })
    }
  })
  return out
})

const total = computed(() => segments.value.reduce((sum, seg) => sum + seg.text.length, 0))

const flatText = computed(() => segments.value.map((seg) => seg.text).join(''))

const visible = computed(() => {
  let budget = typed.value
  const out = []
  for (const seg of segments.value) {
    if (budget <= 0) break
    const text = seg.text.slice(0, budget)
    budget -= text.length
    out.push({ text, cls: seg.cls })
  }
  return out
})

let timer = null
const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false

function later(delay, fn) {
  clearTimeout(timer)
  timer = setTimeout(fn, delay)
}

function typeDelay() {
  // 换行后稍作停顿，模拟真实敲击节奏
  const ch = flatText.value[typed.value - 1]
  return (ch === '\n' ? 90 : 26) + Math.random() * 32
}

function step() {
  if (phase.value === 'typing') {
    if (typed.value < total.value) {
      typed.value += 1
      later(typeDelay(), step)
    } else {
      phase.value = 'holding'
      later(1600, step)
    }
  } else if (phase.value === 'holding') {
    phase.value = 'erasing'
    later(180, step)
  } else if (typed.value > 0) {
    typed.value = Math.max(0, typed.value - 3)
    later(14, step)
  } else {
    snippetIndex.value = (snippetIndex.value + 1) % SNIPPETS.length
    phase.value = 'typing'
    typed.value = 0
    later(420, step)
  }
}

onMounted(() => {
  if (reducedMotion) {
    typed.value = total.value
    return
  }
  later(500, step)
})

onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <div class="vb-window">
    <div class="vb-window-bar">
      <i></i><i></i><i></i>
      <span class="vb-window-lang">{{ current.label }}</span>
    </div>
    <div class="vb-window-code"><span v-for="(seg, i) in visible" :key="i" :class="seg.cls ? 'vb-tok-' + seg.cls : null">{{ seg.text }}</span><span class="vb-caret"></span></div>
  </div>
</template>
