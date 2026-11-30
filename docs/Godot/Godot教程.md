---
title: Godot 4 入门
description: Godot 4 游戏开发中文入门教程：节点与场景、GDScript 语法、信号机制，以及第一个可运行的 2D 角色移动项目。
---

# Godot 4 入门

> 一个免费、开源、2D/3D 一体的游戏引擎。本教程基于 **Godot 4.3 及以上**版本。

## 为什么是 Godot

| 维度 | 说明 |
|------|------|
| 授权 | MIT 协议，商用、闭源发布都不需要付授权费 |
| 体积 | 编辑器只有一个几十 MB 的绿色压缩包，下载解压即可用 |
| 语言 | 内置 GDScript（类 Python 语法），也支持 C# 与 GDExtension |
| 场景架构 | 一切皆节点，场景可以像积木一样互相嵌套、复用 |
| 发布 | 一键导出 Windows / macOS / Linux / Android / Web |

如果你不想被商业引擎的授权条款和上 GB 的安装包绑住，Godot 是当前最省心的选择。

## 安装与新建项目

1. 在 [Godot 官网](https://godotengine.org/download) 下载对应平台的编辑器（**标准版**即可，C# 支持版体积更大）。
2. 解压后运行可执行文件，无需安装。
3. 在项目管理器中点击「新建项目」，选择渲染器：
   - **Forward+**：桌面端 3D 首选，画面效果最全；
   - **Mobile**：移动端 3D；
   - **Compatibility**：2D 项目、Web 导出与老旧显卡，兼容性最好。
4. 填好项目名与路径，点击「创建并编辑」。

> 建议 2D 小游戏直接用 Compatibility 渲染器，导出 Web 版本的成功率最高。

## 核心概念：节点、场景与树

- **节点（Node）**：引擎里最小的功能单元。`Node2D` 有位置，`Sprite2D` 能显示图片，`CharacterBody2D` 能参与物理移动。
- **场景（Scene）**：一棵节点树，保存为 `.tscn` 文本资源。角色、关卡、UI 面板都可以是场景。
- **场景树（SceneTree）**：运行时所有场景拼成的整棵树，根节点是 `get_tree()`。

一个最小可玩的角色场景通常长这样：

```text
Player (CharacterBody2D)
├── AnimatedSprite2D   # 显示与播放动画
├── CollisionShape2D   # 碰撞形状
└── Camera2D           # 可选：让镜头跟随
```

把 `Player.tscn` 拖进 `Level.tscn`，角色就进入了关卡——**场景嵌套**是 Godot 复用内容的主要方式，不需要写继承。

## GDScript 速览

GDScript 的语法接近 Python，但增加了类型标注与引擎关键字：

```gdscript
extends CharacterBody2D

@export var speed: float = 300.0          # 在检查器面板中可编辑
@onready var sprite := $AnimatedSprite2D  # 节点就绪后再取引用

var jump_velocity := -400.0
const GRAVITY := 980.0                    # 常量

func _ready() -> void:
	print("玩家已就绪")

func _physics_process(delta: float) -> void:
	# 水平输入：A/D 或方向键，返回 -1 到 1
	var direction := Input.get_axis("ui_left", "ui_right")
	velocity.x = direction * speed
	velocity.y += GRAVITY * delta
	move_and_slide()
```

几个必须记住的生命周期函数：

| 函数 | 时机 | 典型用途 |
|------|------|----------|
| `_ready()` | 节点及其子节点进入场景树后 | 取引用、初始化状态 |
| `_process(delta)` | 每渲染帧 | 动画、UI、与帧率相关的逻辑 |
| `_physics_process(delta)` | 每个物理帧（默认 60Hz） | 角色移动、碰撞 |
| `_input(event)` | 有输入事件时 | 按键、鼠标事件 |

## 第一个项目：让角色动起来

### 1. 准备场景

新建 `Player` 场景，根节点选 `CharacterBody2D`，再添加 `AnimatedSprite2D` 与 `CollisionShape2D`。在检查器里给 `CollisionShape2D` 指定一个 `RectangleShape2D`，并把角色贴图放进 `AnimatedSprite2D` 的「Sprite Frames」。

### 2. 配置输入映射

打开「项目 → 项目设置 → 输入映射」，添加两个动作：

- `move_left` → `A`、`←`
- `move_right` → `D`、`→`

代码里只引用动作名，按键改了也不用动代码。

### 3. 编写脚本

给根节点挂上脚本：

```gdscript
extends CharacterBody2D

@export var speed: float = 300.0
@onready var sprite: AnimatedSprite2D = $AnimatedSprite2D

func _physics_process(_delta: float) -> void:
	var direction := Input.get_axis("move_left", "move_right")

	if direction != 0.0:
		velocity.x = direction * speed
		sprite.flip_h = direction < 0.0
		sprite.play("run")
	else:
		velocity.x = move_toward(velocity.x, 0.0, speed)
		sprite.play("idle")

	move_and_slide()
```

`move_and_slide()` 会根据 `velocity` 移动节点并处理碰撞，这是 2D 角色移动的标准写法。

### 4. 组装关卡并运行

新建 `Level` 场景，根节点用 `Node2D`，把 `Player.tscn` 拖进去；再添加一个 `TileMapLayer` 画几块地面（物理层记得设置）。按 `F5`，在弹出的窗口里把 `Level` 设为启动场景即可试玩。

## 信号：节点之间的解耦通信

信号是 Godot 的事件系统。子节点发出信号，父节点连接并处理，双方不需要互相持有引用。

```gdscript
# coin.gd —— 定义并发出信号
extends Area2D

signal collected(value: int)

func _on_body_entered(body: Node2D) -> void:
	if body.name == "Player":
		collected.emit(1)
		queue_free()          # 从场景树中移除自身
```

```gdscript
# level.gd —— 连接信号
extends Node2D

var score := 0

func _ready() -> void:
	for coin in $Coins.get_children():
		coin.collected.connect(_on_coin_collected)

func _on_coin_collected(value: int) -> void:
	score += value
	$HUD/ScoreLabel.text = "分数：%d" % score
```

连接方式有两种：在编辑器里用「节点 → 信号」面板可视化连接，或在代码里 `signal.connect(callable)`。前者直观，后者适合动态生成的节点。

## 下一步学什么

| 主题 | 说明 |
|------|------|
| 场景切换 | `get_tree().change_scene_to_file("res://scenes/Level2.tscn")` |
| 资源与预制体 | `.tres` 资源、`preload()` / `load()` 的区别 |
| UI | `Control` 节点、锚点与容器，`HUD` 独立成场景 |
| 存档 | `ConfigFile` 或 `JSON.stringify()` 读写 `user://` |
| 导出 | 下载导出模板，Windows 与 Web 导出最省事 |

## 参考资源

- [Godot 官方文档](https://docs.godotengine.org/zh-cn/stable/)（有完整中文翻译）
- [GDQuest](https://www.gdquest.com/) 的免费 2D/3D 入门课程
- [Godot Asset Library](https://godotengine.org/asset-library/asset) 中的官方与社区插件

---

**继续阅读**：[关于本教程](./关于/前言) ｜ [Jinan 推荐的热键工具](/JinanRec/HotKey)
