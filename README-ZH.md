# dsh-plugin-chat-only

[English](README.md) | 中文

<img src="icon.svg" alt="纯聊天预设图标" width="88" height="88">

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-0.2.1--rc.2-informational)](https://github.com/deepseek-ai/deepseek-harness)

一个通用的、无工具的纯聊天 Agent 预设，适用于 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness)（DSH）。

它新增 `chat-only` 预设（显示名 **纯聊天（无工具）**），面向无法调用工具或上下文窗口很小的本地/小模型（例如 Ollama 上的 `tinyllama`）。

使用该预设的会话**不会发送任何工具 schema**，只带一段简短的人格提示。

## 特性

- **无工具**：请求不携带任何工具 schema，包括从其他插件继承的工具（例如 QQ 机器人工具、Agent Teams 工具）。
- **极简提示**：系统提示只有预设自带的简短人格，并关闭运行时上下文注入。
- **与模型无关**：预设不指定模型、不添加 provider，可与任意已配置的模型路由搭配使用。
- **零额外依赖**：只挂载 DSH 自带的插件，不引入额外 npm 依赖。
- **Web 与 QQ 均可用**：会出现在 Web GUI 的预设选择器和 QQ 机器人的 `/preset` 列表中。

## 环境要求

- DeepSeek Harness，已在 `0.2.1-rc.2` 上测试。
- 需要单独配置模型路由（例如在 `llm-pi-ai` 里配置 Ollama 路由），本插件不提供 provider 或模型。
- 用命令行安装时需要 `PATH` 中有 `pnpm`（`dsh plugin` 会转交给 pnpm）。

## 安装

把插件安装到运行 Web GUI / QQ 机器人的 DSH profile（通常是 `web`）。

下面的命令会同时安装包并把它加入 profile 的 bundle 列表。

### 通过插件管理器（推荐）

用该目录的绝对路径作为 target 执行 install-bundle 操作——在提供 `plugin_manager` 工具时：

```text
plugin_manager(action: "install_bundle", target: "/absolute/path/to/dsh-plugin-chat-only")
```

或在 Web GUI 的插件管理页面中做同样的操作。

插件列表中显示为 **Chat Only preset** **纯聊天预设**。

### 命令行

从本地目录安装：

```bash
dsh plugin --profile web add /absolute/path/to/dsh-plugin-chat-only
```

从 GitHub 安装（发布后可用）：

```bash
dsh plugin --profile web add github:Rachel122twilight/dsh-plugin-chat-only
```

### 验证

- Web GUI 新建会话的预设列表里出现 **纯聊天（无工具）**（id 为 `chat-only`）。
- QQ 聊天里 `/preset` 列出 `chat-only`。
- 插件管理器里出现插件 `dsh-plugin-chat-only`。

### 卸载

```bash
dsh plugin --profile web remove dsh-plugin-chat-only
```

## 用法

预设只决定 Agent 拿到什么，它**不选择模型**，请单独选择模型。

### Web GUI

1. 新建会话。
2. 选择模型（例如 `Ollama …`）。
3. 选择预设 **纯聊天（无工具）**（id 为 `chat-only`）。
4. 正常聊天——模型不会收到任何工具。

### QQ 机器人

在聊天里切换预设：

```text
/preset                 # 查看预设列表和当前预设
/preset chat-only       # 新会话使用 chat-only
/new                    # 开新会话使预设生效
```

或者在 profile patch 的 `im-qqbot` 行中为所有新 QQ 会话绑定该预设：

```yaml
# ~/.dsh/profiles/web/cordis.patch.yml
- id: im-qqbot
  config:
    appId: "<your-qqbot-app-id>"
    appSecret: "<your-qqbot-app-secret>"
    provider: ollama-lan       # 已在 llm-pi-ai 中注册的 OpenAI 兼容路由
    model: tinyllama           # 该路由上的模型
    preset: chat-only          # preset id，不是显示名
    access:
      c2cMode: allowlist
      c2cAllow:
        - "<your-user-openid>"
```

按 `id` 覆盖会整体替换该行的 `config`，所以要保留原有的 `appId`、`appSecret`、`access`。

已有 QQ 会话会保留创建时的 preset——改完请发 `/new`。

## 配置

预设本身没有可配置项。要修改人格提示，请在 profile patch（`~/.dsh/profiles/web/cordis.patch.yml`）中覆盖 Loader 行 `preset-chat-only`。该行的 `config` 会被整体替换，需要完整重述整个配置：

```yaml
- id: preset-chat-only
  name: '@deepseek-ai/dsh-agent-preset'
  config:
    id: chat-only
    name: 纯聊天（无工具）
    description: 只保留简短人格提示的无工具聊天模式，适合不支持工具调用或上下文较小的模型。
    order: 10
    plugins:
      - id: no-tools
        name: 'dsh-plugin-chat-only/runtime'
      - id: persona
        name: '@deepseek-ai/dsh-persona'
        config:
          prefix: You are a warm, concise chat companion. Reply in the user's language, in plain text, without using markdown or tools.
          complete: true
          includeRuntimeContext: false
```

如果想保留“无工具、仅人格”的行为，请保留 `no-tools` 行以及 `complete: true` / `includeRuntimeContext: false`。

修改只对新会话生效（Web：新建会话；QQ：`/new`）。

## 兼容性

- 已在 DSH `0.2.1-rc.2` 上测试，后续 DSH 版本中预设声明和选择器行为可能变化。
- 无工具行为依赖 DSH 的 agent preset、`tools` 服务的作用域限制和 `system-prompt/assemble` 瀑布，这些在已测试版本中均可用。

## 限制

- **仅纯文本**：`chat-only` 会话没有工具、技能、计划、子代理或历史压缩能力，不能读写文件、执行命令、搜索网页或压缩历史。
- **只是可见性控制，不是沙箱**：预设只是让模型看不到工具，不构成访问控制边界。
- **上下文很小**：小模型可能只有 2k–4k token，且预设不带压缩功能——对话变长后请开新会话。
- **效果取决于模型**：人格提示刻意保持简短。如果你的模型需要不同指令，请调整 `prefix`。

## 许可证

[MIT](LICENSE) © 2026 Rachel122twilight
