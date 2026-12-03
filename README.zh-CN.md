# SaveSlot for Hermes Agent

[English](README.md)

把 [Hermes Agent](https://hermes-agent.nousresearch.com) 接到 [SaveSlot](https://saveslot.ai)：用户长期记录的开销、运动、预算、进度以及其他自己在追踪的东西，所有 Agent 共用一份，每个值都带来源和历史。在 Hermes、Claude、ChatGPT、Codex 或其他已连接的 Agent 里记下的内容，下一个 Agent 都能据此回答。

插件是 [Agent Plugins v1](https://agent-plugins.org) 格式的包，Hermes 按普通插件安装。它添加：

- SaveSlot MCP 服务器（`https://api.saveslot.ai/mcp`，streamable HTTP），工具名为 `mcp__saveslot__saveslot_*`；
- `saveslot:saveslot` 技能，告诉 Agent 什么时候适合用 SaveSlot、什么时候读、什么时候先问再记。

这是 Fluxvita Corporation（SaveSlot 的运营方）做的社区插件，不是 Nous Research 官方出品，也未经其背书。

## 安装

```sh
hermes plugins install fluxvita/saveslot-hermes-plugin --enable
```

Hermes 会提示来源不在它的插件目录里：插件暂未上架。可移植包默认装好后是停用的，加 `--enable`（或之后执行 `hermes plugins enable saveslot`）才启用。装完开一个新会话。

## 连接你的 SaveSlot

二选一。

**用浏览器登录（OAuth）**：在运行 Hermes 的机器上执行

```sh
hermes mcp add saveslot --url https://api.saveslot.ai/mcp --auth oauth
```

浏览器会打开页面，登录 SaveSlot（没有账号可免费注册）并选择允许 Hermes 做什么。登录状态由 Hermes 保存和续期。你的 `mcp_servers.saveslot` 条目会取代插件包里的服务器，技能保留。浏览器在另一台设备上时，用 `hermes mcp login saveslot --flow device`，在任意设备上输入它显示的代码。

**或者用令牌**：网关或没有浏览器的机器，用 SaveSlot 命令行签发令牌：

```sh
npm install -g @fluxvita/saveslot
saveslot login --profile cloud
saveslot connect http --profile cloud --name "Hermes Agent"
```

把打印出的令牌写进 `~/.hermes/.env`（或当前 profile 的 `.env`），一行 `SAVESLOT_TOKEN=<令牌>`。插件包里的服务器会把它作为 Bearer 请求头发出，只发给 `api.saveslot.ai`。令牌可以读、记录和建表；只想让 Hermes 读，在 `connect` 命令后加 `--scope read`。

然后开一个新会话，问问「这个月吃饭花了多少钱？」。在 https://app.saveslot.ai 的 Agents 页面可以查看和撤销这个连接。

## Agent 会怎么用

- **读**：你问自己的数字、进度或过去，或者要基于这些数据做计划、总结时，读取你的记录。
- **记**：你让它记录或更正时照做。你顺口提到一条属于已有表的新数据时，它不先问，直接记下，并用一句话告诉你记了什么，你可以让它改或撤销。
- **群聊**：在群聊等别人也能看到回复的地方，只有你在那里要求时它才用 SaveSlot。
- **不记**：你只是在问、假设或闲聊的内容，以及它推断出来而你没说的内容，都不记。不做批量删除。

## 更新或卸载

```sh
hermes plugins update saveslot
hermes plugins remove saveslot
```

如果为 OAuth 加过服务器，也一并删掉：`hermes mcp remove saveslot`。

## 排错

- **提示 `${SAVESLOT_TOKEN} in url/headers is not set`**：两种连接方式都没配。用 OAuth 添加服务器，或在 profile 的 `.env` 里写 `SAVESLOT_TOKEN`，然后开新会话。
- **调用报授权错误**：连接被撤销或已过期。OAuth：`hermes mcp reauth saveslot`；令牌：重新签发一个替换旧值。
- **没有 `mcp__saveslot__` 工具**：看 `hermes plugins list` 里 `saveslot` 是否已启用，以及会话是否开了 `mcp` 工具集。

## 要求

支持可移植包的 Hermes Agent（目录要求的下限为 0.21.6）；SaveSlot 账号（https://saveslot.ai）。

## 隐私

插件包里没有代码，也不存数据。只有 Agent 调用 SaveSlot 工具时，Hermes 才会带着你的令牌或 OAuth 登录请求 SaveSlot 服务器。见 https://saveslot.ai/privacy。

## 开发

`npm run check` 跑 `test/` 下的单元测试：清单、MCP 声明、技能措辞和目录条目，按 Hermes 自己的限制检查。Node 24（`.nvmrc`），没有依赖。装了 Hermes 的话，`hermes plugins validate .` 跑的就是插件目录 CI 的同一套检查。CI 还会检查 PR 标题、签名（`git commit -s`，不加 AI 署名）并扫描密钥。

需要推给用户的改动要同时改 `plugin.json`、`package.json` 和目录条目里的 `version`，并在 `CHANGELOG.md` 加一条。

### 目录上架

`catalog/` 下是为 [hermes-agent](https://github.com/NousResearch/hermes-agent) 仓库准备的两份条目，都由维护者在那边提 PR：

- `catalog/plugin-catalog/saveslot.yaml`：本插件包进插件目录（`hermes plugins install saveslot`）。需要本仓库公开，并把 `sha` 填成要上架的完整 commit；之后每次发版都要再提 PR 移动固定的 commit。
- `catalog/optional-mcps/saveslot/manifest.yaml`：只把服务器放进 MCP 目录（`hermes mcp install saveslot`），用 OAuth 登录。

## 支持

support@saveslot.ai

## 许可证

Apache-2.0
