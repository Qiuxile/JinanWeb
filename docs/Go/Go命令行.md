---
title: Go 命令行：Cobra
description: 用 Cobra 写 Go 命令行程序：命令/参数/标志三要素、子命令、持久与本地标志、参数校验、Hooks、帮助与补全、文档生成，以及 cobra-cli 脚手架。
---

# Go 命令行：Cobra

> Cobra 是 Go 生态里最主流的命令行框架。`kubectl`、`helm`、`hugo`、`etcd` 这些工具的 CLI 都是用它写的。

它由 Go 团队成员 [spf13](https://spf13.com/) 为 [Hugo](https://gohugo.io/) 而写，包含两部分：一个是库（`github.com/spf13/cobra`），一个是生成脚手架的 [cobra-cli](https://github.com/spf13/cobra-cli)。

## 三个核心概念

Cobra 建立在**命令、参数、标志**这三件事上：

| 概念 | 含义 | 例子 |
| --- | --- | --- |
| 命令（COMMAND） | 要执行的操作 | `clone`、`server` |
| 参数（ARG） | 操作的对象 | `git clone URL` 里的 `URL` |
| 标志（FLAG） | 对操作的修饰 | `--bare`、`--port=1313` |

好的命令行读起来像一句话，用户自然知道怎么用。Cobra 推荐的模式是：

```text
APPNAME VERB NOUN --ADJECTIVE
APPNAME COMMAND ARG --FLAG
```

两个真实世界的例子：

```bash
# server 是子命令，port 是标志（1313 是标志的值，不是命令参数）
hugo server --port=1313

# clone 是子命令，URL 是命令参数，bare 是标志
git clone URL --bare
```

## 快速开始

### 安装

```bash
# 作为依赖引入
go get github.com/spf13/cobra@latest

# 需要生成脚手架时，另外安装 CLI 工具
go install github.com/spf13/cobra-cli@latest
```

> 网上不少老文章写的是 `go get -u github.com/spf13/cobra/cobra`，那是旧版把生成器放在库里的写法，现在已经拆成独立的 `cobra-cli`。

### 创建一个命令

假设程序叫 `hugo`，先定义根命令：

**`hugo/cmd/root.go`**

```go
package cmd

import (
	"fmt"
	"os"

	"github.com/spf13/cobra"
)

var rootCmd = &cobra.Command{
	Use:   "hugo",
	Short: "Hugo is a very fast static site generator",
	Long: `A Fast and Flexible Static Site Generator built with
love by spf13 and friends in Go.
Complete documentation is available at https://gohugo.io`,
	Run: func(cmd *cobra.Command, args []string) {
		fmt.Println("run hugo...")
	},
}

// Execute 是命令的执行入口
func Execute() {
	if err := rootCmd.Execute(); err != nil {
		fmt.Println(err)
		os.Exit(1)
	}
}
```

`cobra.Command` 的关键字段：

| 字段 | 作用 |
| --- | --- |
| `Use` | 命令名，也是 `--help` 里的用法行 |
| `Short` | 一句话描述，出现在父命令的子命令列表里 |
| `Long` | 完整描述，出现在本命令的 `--help` 顶部 |
| `Run` | 命令被调用时执行的函数 |

`rootCmd.Execute()` 内部会解析 `os.Args[1:]`（也可以用 `Command.SetArgs` 换掉参数来源），再遍历命令树，为输入找到匹配的子命令和标志。

### 编写 main.go

**`hugo/main.go`**

```go
package main

import "hugo/cmd"

func main() {
	cmd.Execute()
}
```

`main.go` 只负责调用 `cmd.Execute()`，业务逻辑全部放在 `cmd/` 下——这是 Cobra 项目的固定套路。

### 编译并运行

```bash
go build -o hugo
./hugo
# run hugo...
```

`--help` 是自动带的，输出取 `Long`，没有 `Long` 则取 `Short`：

```bash
./hugo --help
# Usage:
#   hugo [flags]
#
# Flags:
#   -h, --help   help for hugo
```

目录结构基本固定：

```text
hugo
├── cmd
│   └── root.go
├── go.mod
├── go.sum
└── main.go
```

## 添加子命令

用 `cobra.Command` 定义新命令，再通过 `rootCmd.AddCommand()` 挂到根命令下。

**`hugo/cmd/version.go`**

```go
package cmd

import (
	"fmt"

	"github.com/spf13/cobra"
)

var versionCmd = &cobra.Command{
	Use:   "version",
	Short: "Print the version number of Hugo",
	Long:  `All software has versions. This is Hugo's`,
	Run: func(cmd *cobra.Command, args []string) {
		fmt.Println("Hugo Static Site Generator v0.9 -- HEAD")
	},
}

func init() {
	rootCmd.AddCommand(versionCmd)
}
```

重新编译后，帮助信息多出 `hugo [command]` 用法和子命令列表：

```text
Usage:
  hugo [flags]
  hugo [command]

Available Commands:
  completion  Generate the autocompletion script for the specified shell
  help        Help about any command
  version     Print the version number of Hugo
```

其中 `completion` 和 `help` 是 Cobra 自动加上的，`version` 是我们自己的。查看子命令帮助有两种写法，效果一样：

```bash
./hugo help version
./hugo version -h
```

## 命令行标志

Cobra 直接适配 [pflag](https://github.com/spf13/pflag)，标志的定义方式和 Go 标准库 `flag` 很像。

### 持久标志

持久标志（PersistentFlag）对本命令和它的**所有子命令**都生效，适合放全局开关：

```go
var Verbose bool

rootCmd.PersistentFlags().BoolVarP(&Verbose, "verbose", "v", false, "verbose output")
```

### 本地标志

本地标志只对当前命令生效：

```go
var Source string

rootCmd.Flags().StringVarP(&Source, "source", "s", "", "Source directory to read from")
```

### 父命令的本地标志

默认情况下，Cobra 只解析**目标命令**上的本地标志，父命令的本地标志会被忽略。打开 `TraverseChildren` 后，Cobra 会沿着命令链逐层解析：

```go
var rootCmd = &cobra.Command{
	Use:              "hugo",
	TraverseChildren: true,
}
```

加一个 `print` 子命令验证一下：

**`hugo/cmd/print.go`**

```go
var printFlag string

var printCmd = &cobra.Command{
	Use: "print [OPTIONS] [COMMANDS]",
	Run: func(cmd *cobra.Command, args []string) {
		fmt.Println("run print...")
		fmt.Printf("printFlag: %v\n", printFlag)
		fmt.Printf("Source: %v\n", Source)
	},
}

func init() {
	rootCmd.AddCommand(printCmd)
	printCmd.Flags().StringVarP(&printFlag, "flag", "f", "", "print flag for local")
}
```

对比两种执行方式：

```bash
# 父命令的 -s 在子命令前，TraverseChildren = true 时能被解析
./hugo -s test-source print -f test-flag
# run print...
# printFlag: test-flag
# Source: test-source

# 关掉 TraverseChildren 后同样的命令会失败
# Error: unknown shorthand flag: 's' in -s
```

### 必选标志

标志默认可选，用 `MarkFlagRequired` 把它变成必填，没传就报错：

```go
var Region string

rootCmd.Flags().StringVarP(&Region, "region", "r", "", "AWS region (required)")
rootCmd.MarkFlagRequired("region")
```

```bash
./hugo
# Error: required flag(s) "region" not set
```

### 把标志绑定到 Viper

标志的值除了绑到变量，也可以绑到 [Viper](https://github.com/spf13/viper)，之后统一用 `viper.Get()` 读取（命令行 > 环境变量 > 配置文件的优先级由 Viper 负责）：

```go
func init() {
	rootCmd.PersistentFlags().StringVar(&author, "author", "YOUR NAME", "Author name for copyright attribution")
	viper.BindPFlag("author", rootCmd.PersistentFlags().Lookup("author"))
}
```

配合 `cobra.OnInitialize()` 注册配置加载函数，它会在 `Execute()` 时、`Run` 之前执行：

```go
var cfgFile string

func init() {
	cobra.OnInitialize(initConfig)
	rootCmd.Flags().StringVarP(&cfgFile, "config", "c", "", "config file")
}

func initConfig() {
	if cfgFile != "" {
		viper.SetConfigFile(cfgFile)
	} else {
		home, err := os.UserHomeDir()
		if err != nil {
			fmt.Println(err)
			os.Exit(1)
		}

		viper.AddConfigPath(home)
		viper.SetConfigName(".cobra")
	}

	if err := viper.ReadInConfig(); err != nil {
		fmt.Println("Can't read config:", err)
		os.Exit(1)
	}
}
```

```bash
./hugo -r test-region --author spf13 -c ./config.yaml
# Config: map[author:spf13 password:123456 server:map[ip:127.0.0.1 port:8080] username:...]
```

> pflag、Viper、Cobra 出自同一位作者，三者配合使用是官方推荐姿势。

## 参数验证

`Command.Args` 是一个 `func(cmd *Command, args []string) error`，用来校验位置参数。Cobra 内置了常用的几种：

| 验证函数 | 行为 |
| --- | --- |
| `NoArgs` | 有任何参数就报错 |
| `ArbitraryArgs` | 接受任意参数 |
| `OnlyValidArgs` | 参数必须在 `ValidArgs` 里 |
| `MinimumNArgs(n)` | 参数数量至少 n 个 |
| `MaximumNArgs(n)` | 参数数量至多 n 个 |
| `ExactArgs(n)` | 参数数量必须等于 n |
| `ExactValidArgs(n)` | 数量为 n 且都在 `ValidArgs` 里 |
| `RangeArgs(min, max)` | 数量在 `[min, max]` 之间 |

```go
var versionCmd = &cobra.Command{
	Use: "version",
	Run: func(cmd *cobra.Command, args []string) {
		fmt.Println("Hugo Static Site Generator v0.9 -- HEAD")
	},
	Args: cobra.MaximumNArgs(2), // 位置参数多于 2 个则报错
}
```

```bash
./hugo version a b     # 正常
./hugo version a b c   # Error: accepts at most 2 arg(s), received 3
```

自定义校验也一样简单：

```go
var printCmd = &cobra.Command{
	Use: "print [OPTIONS] [COMMANDS]",
	Run: func(cmd *cobra.Command, args []string) {
		fmt.Printf("args: %v\n", args)
	},
	Args: func(cmd *cobra.Command, args []string) error {
		if len(args) < 1 {
			return errors.New("requires at least one arg")
		}
		if len(args) > 4 {
			return errors.New("the number of args cannot exceed 4")
		}
		if args[0] != "a" {
			return errors.New("first argument must be 'a'")
		}
		return nil
	},
}
```

## Hooks：在 Run 前后插逻辑

Cobra 提供了五个钩子，执行顺序固定：

```text
PersistentPreRun → PreRun → Run → PostRun → PersistentPostRun
```

- `Persistent*` 系列对子命令同样生效
- 子命令若定义了自己的 `Persistent*Run`，就不会继承父命令的那一个

```go
var rootCmd = &cobra.Command{
	Use: "hugo",
	PersistentPreRun: func(cmd *cobra.Command, args []string) {
		fmt.Println("hugo PersistentPreRun")
	},
	PreRun: func(cmd *cobra.Command, args []string) {
		fmt.Println("hugo PreRun")
	},
	Run: func(cmd *cobra.Command, args []string) {
		fmt.Println("run hugo...")
	},
	PostRun: func(cmd *cobra.Command, args []string) {
		fmt.Println("hugo PostRun")
	},
	PersistentPostRun: func(cmd *cobra.Command, args []string) {
		fmt.Println("hugo PersistentPostRun")
	},
}
```

每个钩子都有对应的 `E` 版本（`PreRunE`、`RunE`……），返回值带 `error`。**同名钩子只执行 E 版本**：同时定义 `Run` 和 `RunE` 时，只跑 `RunE`。

```go
PreRunE: func(cmd *cobra.Command, args []string) error {
	fmt.Println("hugo PreRunE")
	return errors.New("PreRunE err") // 返回错误会终止执行
},
```

## 自定义帮助与用法

### 帮助命令 / 帮助函数 / 帮助模板

```go
cmd.SetHelpCommand(cmd *Command)         // 替换 help 子命令
cmd.SetHelpFunc(f func(*Command, []string)) // 替换 -h/--help 的处理函数
cmd.SetHelpTemplate(s string)            // 替换帮助信息的模板
```

区别在于：`help` 子命令走 `SetHelpCommand`，`-h/--help` 走 `SetHelpFunc`，两者都会先执行钩子（`help` 命令会，`-h` 不会重复执行 PreRun）。

```go
rootCmd.SetHelpCommand(&cobra.Command{
	Use:    "help",
	Short:  "Custom help command",
	Hidden: true,
	Run: func(cmd *cobra.Command, args []string) {
		fmt.Println("Custom help command")
	},
})

rootCmd.SetHelpFunc(func(command *cobra.Command, strings []string) {
	fmt.Println(strings) // strings 是标志与参数列表
})
```

用模板可以完全控制输出（标准 Go Template 语法）：

```go
rootCmd.SetHelpTemplate(`Custom Help Template:
Usage:
    {{.UseLine}}
Description:
    {{.Short}}
Commands:
{{- range .Commands}}
    {{.Name}}: {{.Short}}
{{- end}}
`)
```

### 自定义 Usage

用户输入非法标志或命令时，Cobra 会打印 `Usage`。默认格式和帮助信息一致，也可以换掉：

```go
cmd.SetUsageFunc(f func(*Command) error)
cmd.SetUsageTemplate(s string)
```

```bash
./hugo --demo
# Error: unknown flag: --demo
# Usage:
#   hugo [flags]
#   hugo [command]
# ...
```

## 未知命令建议

敲错命令时给出最相似的候选，`git statu` 那种体验：

```bash
./hugo vers
# Error: unknown command "vers" for "hugo"
#
# Did you mean this?
#         version
```

三个相关开关：

```go
command.DisableSuggestions = true        // 彻底关闭建议
command.SuggestionsMinimumDistance = 1   // 允许几个字符不匹配，默认 2
```

> 实测要点：要让它生效，`Command.TraverseChildren` 必须是 `false`。

## Shell 补全

Cobra 会自动挂一个 `completion` 子命令，支持 `bash`、`fish`、`powershell`、`zsh`：

```bash
./hugo completion
# Available Commands:
#   bash        Generate the autocompletion script for bash
#   fish        Generate the autocompletion script for fish
#   powershell  Generate the autocompletion script for powershell
#   zsh         Generate the autocompletion script for zsh
```

以 zsh 为例，只对当前会话生效：

```bash
go install .                        # 先装到 $GOPATH/bin
source <(hugo completion zsh)
hugo v<Tab>                         # 自动补全为 hugo version
```

要永久生效就写进 `~/.zshrc`，或按 `hugo completion zsh -h` 里给出的 Linux / macOS 路径生成补全文件。

> 生成补全脚本前，记得把钩子里的 `fmt.Println` 都注释掉，否则输出会被当成命令执行，报 `unknown command "PersistentPreRunE"`。

## 生成文档

Cobra 支持生成 Markdown、ReStructuredText、Man Page 三类文档。加一个标志控制是否生成：

```go
var MarkdownDocs bool

func init() {
	rootCmd.Flags().BoolVarP(&MarkdownDocs, "md-docs", "m", false, "gen Markdown docs")
}

func GenDocs() {
	if MarkdownDocs {
		if err := doc.GenMarkdownTree(rootCmd, "./docs/md"); err != nil {
			fmt.Println(err)
			os.Exit(1)
		}
	}
}
```

```go
func main() {
	cmd.Execute()
	cmd.GenDocs()
}
```

```bash
./hugo --md-docs
tree docs/md
# docs/md
# ├── hugo.md
# ├── hugo_completion.md
# ├── hugo_completion_bash.md
# ├── hugo_print.md
# └── hugo_version.md
```

主命令、子命令、补全命令的文档会一起生成。

## 用 cobra-cli 生成项目

Cobra 项目结构高度固定，所以官方提供了 `cobra-cli` 脚手架。

### 初始化

```bash
mkdir cog && cd cog
go mod init github.com/you/cog
cobra-cli init
```

生成的结构和手写的一模一样，只多一个 `LICENSE`：

```text
cog
├── LICENSE
├── cmd
│   └── root.go
├── go.mod
├── go.sum
└── main.go
```

### 可选标志

```bash
cobra-cli init --author "your-name" --license mit --viper
```

| 标志 | 作用 |
| --- | --- |
| `--author` | 写入 LICENSE 与文件头的作者信息 |
| `--license` | 许可证：`GPLv2`、`GPLv3`、`LGPL`、`AGPL`、`MIT`、`2-Clause BSD`、`3-Clause BSD` |
| `--viper` | 生成 Viper 配置相关代码 |

### 添加命令

```bash
cobra-cli add serve
cobra-cli add config
cobra-cli add create -p 'configCmd'   # 作为 config 的子命令
```

`-p` 指定父命令的变量名，必须是**小驼峰**（`configCmd`），因为脚手架给 `config` 生成的变量就叫 `configCmd`。

```bash
go run main.go config create
# create called
```

### 用配置文件代替标志

不想每次都写 `--author`、`--license`，就建一个 `~/.cobra.yaml`：

```yaml
author: your-name <you@example.com>
year: 2026
license: MIT
useViper: true
```

之后 `cobra-cli init` 会提示使用了该配置文件，LICENSE 与文件头注释都会自动补全。配置文件不在默认位置时用 `--config` 指定。

## 小结

- 写 Cobra 程序先想清楚**命令、参数、标志**：`APPNAME COMMAND ARG --FLAG`
- `main.go` 只调 `cmd.Execute()`，所有命令放 `cmd/`，一个命令一个文件
- 全局开关用 `PersistentFlags`，局部用 `Flags`；父子命令交叉传参要开 `TraverseChildren`
- 参数校验用 `Args`，内置函数覆盖了绝大多数场景，特殊规则写自定义函数
- 需要在 `Run` 前后做事就用 Hooks，注意 `E` 版本会覆盖非 E 版本
- 帮助、Usage、文档、补全都内置，`cobra-cli` 能把骨架一次生成

## 参考

- [Cobra 官网](https://cobra.dev/)
- [Cobra 源码](https://github.com/spf13/cobra)
- [Cobra 文档（pkg.go.dev）](https://pkg.go.dev/github.com/spf13/cobra)
- [cobra-cli 文档](https://github.com/spf13/cobra-cli/blob/main/README.md)

---

**继续阅读**：[Go 基础语法](./Go基础语法.md) ｜ [Go 并发编程](./Go并发.md) ｜ [Go 网络编程](./Go网络.md)
