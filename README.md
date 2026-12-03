# SaveSlot for Hermes Agent

[中文](README.zh-CN.md)

Connects [Hermes Agent](https://hermes-agent.nousresearch.com) to [SaveSlot](https://saveslot.ai): the user's long-term record of spending, workouts, budgets, progress and anything else they track, shared by every agent they use, each value with its sources and history. What you record from Hermes, Claude, ChatGPT, Codex or any other connected agent, the next one can answer from.

Ask about your own numbers and progress, get reviews and plans built on your own data, record what you did, and start tracking something new, all in plain language.

## What you can do

- Ask about your own records: "what did I spend on food this month?", "when did I last run?".
- Get a review or a plan built on them: a monthly spending review against your budget, a training plan from last month's workouts.
- Record, correct or undo entries by saying what happened.
- Start tracking something new: Hermes drafts the tables and fields, and creates them once you agree.

Example prompts:

- "How much did I spend on eating out this month, and how does that compare with last month?"
- "Did 5×5 squats at 80 kg today."
- "Give me a weekly review of my training."
- "I want to start tracking my blood pressure."
- "The 38 for lunch yesterday was wrong, it was 42."

## What the plugin adds

The plugin is an [Agent Plugins v1](https://agent-plugins.org) package, which Hermes installs like any plugin. It adds:

- the SaveSlot MCP server (`https://api.saveslot.ai/mcp`, streamable HTTP), whose tools appear as `mcp__saveslot__saveslot_*`;
- a `saveslot:saveslot` skill that tells the agent when SaveSlot fits, when to read, and when to record;
- a `saveslot:start-tracking` skill that sets up a new kind of record with your agreement, and a `saveslot:progress-review` skill that builds a review or plan on your records, only reading.

You need a SaveSlot account: create one free at https://saveslot.ai when you sign in.

This is a community plugin by Fluxvita Corporation, which runs SaveSlot. It is not made or endorsed by Nous Research.

## Install

```sh
hermes plugins install fluxvita/saveslot-hermes-plugin --enable
```

Hermes warns that the source is not from its catalog: the plugin is not listed there yet. Portable packages install disabled unless you pass `--enable` (or run `hermes plugins enable saveslot` later). Start a new session afterwards.

## Connect your SaveSlot

Pick one.

**Sign in with a browser (OAuth).** In a terminal on the machine running Hermes:

```sh
hermes mcp add saveslot --url https://api.saveslot.ai/mcp --auth oauth
```

A browser page opens: sign in to SaveSlot (or create a free account) and choose what Hermes may do. Hermes keeps the sign-in and refreshes it. Your `mcp_servers.saveslot` entry takes the place of the package's server; the skill stays. If the browser is on another device, use `hermes mcp login saveslot --flow device` and enter the code it shows on any device.

**Or use a token.** For a gateway or any machine without a browser, issue a token from the SaveSlot command line:

```sh
npm install -g @fluxvita/saveslot
saveslot login --profile cloud
saveslot connect http --profile cloud --name "Hermes Agent"
```

Put the token it prints in `~/.hermes/.env` (or the active profile's `.env`) as a line `SAVESLOT_TOKEN=<token>`. The package's server sends it as a bearer header, only to `api.saveslot.ai`. The token can read, record and create tables; add `--scope read` to the `connect` command to let Hermes read only.

Then start a new session and ask, for example, "what did I spend on food this month?". You can see and revoke the connection on the Agents page at https://app.saveslot.ai.

## What the agent does with it

- **Reads** your records when you ask about your own numbers, progress or past, or want a plan or summary built on them.
- **Records** what you ask it to record or correct. When you mention a new fact that fits one of your tables, it records it without asking first and says in one line what it recorded, so you can have it changed or undone.
- **In group chats** and anywhere else other people can read the replies, it uses SaveSlot only when you ask for it there.
- **Never records** what you only ask about, suppose or chat about, or what it inferred and you did not say.
- **Creates new tables** only after you agree to the draft it shows you.
- There is no bulk delete: it undoes only entries you name. To clear a table or your whole account, use https://app.saveslot.ai.

## Update or remove

```sh
hermes plugins update saveslot
hermes plugins remove saveslot
```

If you added the server for OAuth, remove it too: `hermes mcp remove saveslot`.

## Troubleshooting

- **`${SAVESLOT_TOKEN} in url/headers is not set`.** Neither way of connecting is set up: add the server with OAuth, or put `SAVESLOT_TOKEN` in the profile's `.env`. Then start a new session.
- **Calls fail with an authorization error.** The connection was revoked or expired. OAuth: `hermes mcp reauth saveslot`. Token: issue a new one and replace the old value.
- **No `mcp__saveslot__` tools.** Check `hermes plugins list` shows `saveslot` enabled, and that the `mcp` toolset is on for the session.

## Requirements

Hermes Agent with portable package support (catalog floor 0.21.6). A SaveSlot account at https://saveslot.ai.

## Privacy

The package holds no code and no data. Hermes calls the SaveSlot server only when the agent uses a SaveSlot tool, with your token or OAuth sign-in.

- Privacy policy: https://saveslot.ai/privacy
- Terms: https://saveslot.ai/terms

## Development

`npm run check` runs the unit tests (`test/`): the manifest, the MCP declaration, the skill's wording and the catalog entries, with the limits Hermes applies. Node 24 (`.nvmrc`); no dependencies. With Hermes installed, `hermes plugins validate .` runs the same check as the plugin catalog's CI. CI also checks the pull request title, the sign-offs (`git commit -s`, no AI attribution) and scans for secrets.

A change users should receive bumps `version` in `plugin.json`, `package.json` and the catalog entry, and adds its `CHANGELOG.md` entry.

### Catalog listings

`catalog/` holds two entries prepared for the [hermes-agent](https://github.com/NousResearch/hermes-agent) repository. Both are submitted by pull request there, by the maintainers:

- `catalog/plugin-catalog/saveslot.yaml`: this package in the plugin catalog (`hermes plugins install saveslot`). It needs this repository public and `sha` set to the full commit being listed; every later release is a new pull request moving the pin.
- `catalog/optional-mcps/saveslot/manifest.yaml`: the server alone in the MCP catalog (`hermes mcp install saveslot`), signed in with OAuth.

## Support

support@saveslot.ai, or https://saveslot.ai/support.

## License

Apache-2.0
