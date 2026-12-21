# SaveSlot for Hermes Agent

> [!WARNING]
> 这个插件已不再维护，并已从 Hermes 插件目录下架（[NousResearch/hermes-agent#173938](https://github.com/NousResearch/hermes-agent/pull/173938)）。本仓库已归档，只读保留。

[English](README.md)

把 [Hermes Agent](https://hermes-agent.nousresearch.com) 接到 [SaveSlot](https://saveslot.ai)：用户长期记录的开销、运动、预算、进度以及其他自己在追踪的东西，所有 Agent 共用一份，每个值都带来源和历史。在 Hermes、Claude、ChatGPT、Codex 或其他已连接的 Agent 里记下的内容，下一个 Agent 都能据此回答。

用平常说话的方式问自己的数字和进度、根据自己的数据做回顾和计划、记下做过的事、开始记录一类新的事。

## 能做什么

- 问自己的记录：「这个月吃饭花了多少？」「我上次跑步是哪天？」
- 根据记录做回顾或计划：对照预算的月度开销回顾、根据上个月训练排的训练计划。
- 说一句发生了什么，就能记下、更正或撤销一条记录。
- 回头查：一条记录是谁改的、原来是什么，某一天记录是什么样，上次看过之后改了什么，记录依据的是你说过的哪句话。
- 接入你在 SaveSlot 连接的应用和设备的数据：Hermes 把它们的表加进合适的 slot，只读，由数据来源自动更新；也会推荐值得连接的数据来源，附上连接页面。
- 开始记录新的事：说一声，Hermes 就建好表和字段（有合适的 SaveSlot 指南就照指南建），再告诉你建了什么。

示例提问：

- 「这个月在外面吃饭花了多少？和上个月比呢？」
- 「今天深蹲 5×5，80 公斤。」
- 「给我做个这周的训练回顾。」
- 「我想开始记血压。」
- 「昨天午饭记的 38 不对，是 42。」
- 「上周以来我的预算改了什么？」
- 「我把手机的健康数据连到 SaveSlot 了。」

## 插件加了什么

插件是 [Agent Plugins v1](https://agent-plugins.org) 格式的包，Hermes 按普通插件安装。它添加：

- SaveSlot MCP 服务器（`https://api.saveslot.ai/mcp`，streamable HTTP），工具名为 `mcp__saveslot__*`（例如 `mcp__saveslot__record_read`），即 saveslot 0.5 及以后的工具名；
- `saveslot:saveslot` 技能，告诉 Agent 什么时候适合用 SaveSlot、什么时候读、什么时候记；
- `saveslot:start-tracking` 技能，你要记一类新的事时帮你建好；`saveslot:progress-review` 技能，根据你的记录做回顾或计划，只读不改。

需要一个 SaveSlot 账号，登录时可在 https://saveslot.ai 免费注册。

这是 FluxVita Corporation（SaveSlot 的运营方）做的社区插件，不是 Nous Research 官方出品，也未经其背书。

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
hermes config set mcp_servers.saveslot.trust untrusted
```

浏览器会打开页面，登录 SaveSlot（没有账号可免费注册）并选择允许 Hermes 做什么：读取、记录、新建 slot、删除记录等页面上列出的权限。登录状态由 Hermes 保存和续期。你的 `mcp_servers.saveslot` 条目会取代插件包里的服务器，连同包里的 `trust: untrusted` 一起被取代；第二条命令把它加回来，Hermes 每次写入前仍会先问你。技能保留。浏览器在另一台设备上时，用 `hermes mcp login saveslot --flow device`，在任意设备上输入它显示的代码。

**或者用令牌**：网关或没有浏览器的机器，用 SaveSlot 命令行签发令牌：

```sh
npm install -g @fluxvita/saveslot
saveslot login --profile cloud
saveslot connect http --profile cloud --name "Hermes Agent"
```

用 `hermes config set SAVESLOT_TOKEN <令牌>` 把打印出的令牌存进当前 profile。插件包里的服务器会把它作为 Bearer 请求头发出，只发给 `api.saveslot.ai`。令牌可以读、记录和建表，但不能删除记录，除非加 `--scope +delete`；只想让 Hermes 读，改加 `--scope read`。连接撤销后名字仍被占用，所以再签令牌要换一个 `--name`（`saveslot connection list` 能看到用过的名字）。

然后开一个新会话，问问「这个月吃饭花了多少钱？」。在 https://app.saveslot.ai 的 My agents 页面可以查看和撤销这个连接。

## Agent 会怎么用

- **读**：你问自己的数字、进度或过去，或者要基于这些数据做计划、总结时，读取你的记录。
- **记**：你让它记录或更正的，以及你顺口提到、属于已有表的新数据，它都会记。每次写入前 Hermes 会先请你批准：仅这一次、本次会话或总是允许，按工具分别记。服务器标为不受信任，所以读取前 Hermes 也会这样问：它不采信服务器说某个工具只读。无人值守的场景（定时任务、没人确认的网关）SaveSlot 调用会被拒绝。回复里会用一句话说明记了什么，你可以让它改或撤销。
- **群聊**：在群聊等别人也能看到回复的地方，只有你在那里要求时它才用 SaveSlot。
- **不记**：你只是在问、假设或闲聊的内容，以及它推断出来而你没说的内容，都不记。
- **回答记录的来历**：一条记录的历史（谁在什么时候改了什么）、过去某个时刻的样子、它来自你说过的哪些话或哪些文件。
- **接入已连接的数据**：你在 SaveSlot 连接的应用或设备和某个 slot 对得上时，它把这个数据来源的表作为外部只读表加进去（只读，由数据来源自动更新），再告诉你加了什么；只能看部分 slot 的连接做不了。从别的工具或服务成批取来的记录按来源键写入，再导入一遍同样的记录不会重复。
- **改表**：你要改表（加字段、改名、改说明），它就改，改完说明改了什么；改名或删表要等你确认。
- **建表**：你说要记一类新的事，它就建，建完告诉你表、字段和单位；拿不准你是不是这个意思时才先问。想先看草稿，直接说。
- **删除**分三种：你点名说记错的记录会被撤销（历史保留）；「撤回刚才那次改动」会撤回那一次写入；「忘掉我说过的话」会先列出删掉那些话会去掉什么，你同意了才删，24 小时内可以取消。没有批量删除：它只撤销你点名的记录。要清空一张表或整个账号，去 https://app.saveslot.ai 。

## 更新或卸载

```sh
hermes plugins update saveslot
hermes plugins remove saveslot
```

如果为 OAuth 加过服务器，也一并删掉：`hermes mcp remove saveslot`。

## 排错

- **提示 `${SAVESLOT_TOKEN} in url/headers is not set`**：两种连接方式都没配。用 OAuth 添加服务器，或用 `hermes config set` 存好 `SAVESLOT_TOKEN`，然后开新会话。
- **调用报授权错误**：连接被撤销或已过期。OAuth：`hermes mcp reauth saveslot`；令牌：换个名字重新签发一个，替换旧值。
- **没有 `mcp__saveslot__` 工具**：看 `hermes plugins list` 里 `saveslot` 是否已启用，以及会话是否开了 `mcp` 工具集。

## 要求

支持可移植包的 Hermes Agent（目录要求的下限为 0.21.6）；SaveSlot 账号（https://saveslot.ai）。

## 隐私

插件包里没有代码，也不存数据。只有 Agent 调用 SaveSlot 工具时，Hermes 才会带着你的令牌或 OAuth 登录请求 SaveSlot 服务器。

- 隐私政策：https://saveslot.ai/privacy
- 服务条款：https://saveslot.ai/terms

## 开发

`npm run check` 跑 `test/` 下的单元测试：清单、MCP 声明、技能措辞和目录条目，按 Hermes 自己的限制检查。Node 24（`.nvmrc`），没有依赖。装了 Hermes 的话，`hermes plugins validate .` 跑的就是插件目录 CI 的同一套检查。CI 还会检查 PR 标题、签名（`git commit -s`，不加 AI 署名）并扫描密钥。

需要推给用户的改动要同时改 `plugin.json`、`package.json` 和目录条目里的 `version`，并在 `CHANGELOG.md` 加一条。

### 目录上架

`catalog/plugin-catalog/saveslot.yaml` 是本插件包在 [hermes-agent](https://github.com/NousResearch/hermes-agent) 插件目录里的条目（`hermes plugins install saveslot`）。由我们在那边提 PR，`sha` 填成要上架的 `main` 完整 commit；之后每次发版都再提 PR 移动固定的 commit，所以 `main` 不能强推。MCP 目录（`optional-mcps/`）已不收新条目。

## 支持

support@saveslot.ai ，或 https://saveslot.ai/support 。

## 许可证

Apache-2.0
