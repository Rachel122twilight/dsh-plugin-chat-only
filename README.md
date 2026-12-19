# dsh-plugin-chat-only

English | [中文](README-ZH.md)

<img src="icon.svg" alt="Chat Only preset icon" width="88" height="88">

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![DSH](https://img.shields.io/badge/DSH-0.2.1--rc.2-informational)](https://github.com/deepseek-ai/deepseek-harness)

A generic, tool-free chat-only agent preset for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (DSH).

It adds the `chat-only` preset (display name **纯聊天（无工具）**) for local or small models that cannot call tools or have a very small context window — for example `tinyllama` served by Ollama.

A session using this preset sends **zero tool schemas** and only a short persona prompt.

## Features

- **Tool-free by design** — the request carries no tool schemas, including tools inherited from other plugins (for example QQ bot tools and Agent Teams tools).
- **Minimal prompt** — the system prompt is just the preset's short persona, with runtime context suppressed.
- **Model-agnostic** — the preset names no model and adds no provider.  use it with any configured model route.
- **No dependencies** — the bundle only mounts plugins that ship with DSH.
- **Works in Web and QQ** — available in the Web GUI preset picker and in the QQ bot's `/preset` list.

## Requirements

- DeepSeek Harness, tested on `0.2.1-rc.2`.
- A model route configured separately (for example an Ollama route under `llm-pi-ai`), this bundle does not add providers or models.
- `pnpm` on `PATH` when installing from the command line (`dsh plugin` delegates to pnpm).

## Installation

Install the bundle into the DSH profile that runs your Web GUI / QQ bot (usually `web`).

The commands below install the package **and** select it as a profile bundle layer.

### Plugin Manager (recommended)

Use the install-bundle action with the absolute path of this checkout as the target — through the `plugin_manager` agent tool when available:

```text
plugin_manager(action: "install_bundle", target: "/absolute/path/to/dsh-plugin-chat-only")
```

or the equivalent control in the Web GUI.

The bundle is listed as **Chat Only preset** **纯聊天预设**.

### CLI

From a local checkout:

```bash
dsh plugin --profile web add /absolute/path/to/dsh-plugin-chat-only
```

From GitHub (once published):

```bash
dsh plugin --profile web add github:Rachel122twilight/dsh-plugin-chat-only
```

### Verify

- The Web GUI new-session preset picker lists **纯聊天（无工具）** (id `chat-only`).
- A QQ chat's `/preset` lists `chat-only`.
- The Plugin Manager lists the bundle `dsh-plugin-chat-only`.

### Uninstall

```bash
dsh plugin --profile web remove dsh-plugin-chat-only
```

## Usage

The preset controls what the agent is given, it does **not** select the model. Pick the model separately.

### Web GUI

1. Start a new session.
2. Select your model (for example `Ollama …`).
3. Select the preset **纯聊天（无工具）** (id `chat-only`).
4. Chat normally — the model receives no tools.

### QQ bot

Switch the preset for a chat:

```text
/preset                 # list presets and the current one
/preset chat-only       # use chat-only for new sessions
/new                    # start a new session so the preset takes effect
```

Or bind it for every new QQ session in the `im-qqbot` row of your profile patch:

```yaml
# ~/.dsh/profiles/web/cordis.patch.yml
- id: im-qqbot
  config:
    appId: "<your-qqbot-app-id>"
    appSecret: "<your-qqbot-app-secret>"
    provider: ollama-lan       # an OpenAI-compatible route registered in llm-pi-ai
    model: tinyllama           # a model registered on that route
    preset: chat-only          # preset id, not the display name
    access:
      c2cMode: allowlist
      c2cAllow:
        - "<your-user-openid>"
```

An `id`-targeted override replaces the row's `config` wholesale, so keep your existing `appId`, `appSecret` and `access` values.

Existing QQ sessions keep the preset they were created with — send `/new` after changing it.

## Configuration

The preset has no options of its own. To change the persona prompt, override the Loader row `preset-chat-only` in your profile patch (`~/.dsh/profiles/web/cordis.patch.yml`).

 The row's `config` is replaced wholesale, so restate the whole config:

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

Keep the `no-tools` row and `complete: true` / `includeRuntimeContext: false` if you want to preserve the tool-free, persona-only behavior. 

Changes apply to new sessions (Web: start a new session; QQ: `/new`).

## Compatibility

- Tested on DSH `0.2.1-rc.2`. Preset declarations and picker behavior may change in later DSH versions.
- Tool-free behavior depends on DSH agent presets, the `tools` service's scoped restriction, and the `system-prompt/assemble` waterfall, all present in the tested version.

## Limitations

- **Plain text only.** A `chat-only` session has no tools, skills, planning, subagents or history compaction. It cannot read or write files, run commands, search the web or compact its history.
- **Visibility control, not a sandbox.** The preset removes tools from what the model sees, it is not an access-control boundary.
- **Small context.** Tiny models may have only 2k–4k tokens and the preset has no compaction — start a new session when a chat gets long.
- **Model quality is up to the model.** The persona is deliberately short. adjust `prefix` if your model needs different instructions.

## License

[MIT](LICENSE) © 2026 Rachel122twilight
