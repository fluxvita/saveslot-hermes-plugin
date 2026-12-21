# SaveSlot for Hermes Agent

> [!WARNING]
> This plugin is no longer maintained, and it has been withdrawn from the Hermes plugin catalog ([NousResearch/hermes-agent#173938](https://github.com/NousResearch/hermes-agent/pull/173938)). This repository is archived and kept read-only.

[中文](README.zh-CN.md)

Connects [Hermes Agent](https://hermes-agent.nousresearch.com) to [SaveSlot](https://saveslot.ai): the user's long-term record of spending, workouts, budgets, progress and anything else they track, shared by every agent they use, each value with its sources and history. What you record from Hermes, Claude, ChatGPT, Codex or any other connected agent, the next one can answer from.

Ask about your own numbers and progress, get reviews and plans built on your own data, record what you did, and start tracking something new, all in plain language.

## What you can do

- Ask about your own records: "what did I spend on food this month?", "when did I last run?".
- Get a review or a plan built on them: a monthly spending review against your budget, a training plan from last month's workouts.
- Record, correct or undo entries by saying what happened.
- Look back: who changed a record and what it was before, how your records stood on a past day, what changed since you last looked, and what you said that a record rests on.
- Bring in data from apps and devices you connected to SaveSlot: Hermes adds their tables to the slot they fit, read-only and kept up to date by the source, and suggests a source worth connecting with the page to connect it.
- Start tracking something new: ask, and Hermes sets up the tables and fields (from one of SaveSlot's guides when one fits), then tells you what it created.

Example prompts:

- "How much did I spend on eating out this month, and how does that compare with last month?"
- "Did 5×5 squats at 80 kg today."
- "Give me a weekly review of my training."
- "I want to start tracking my blood pressure."
- "The 38 for lunch yesterday was wrong, it was 42."
- "What changed in my budget since last week?"
- "I've connected my phone's health data to SaveSlot."

## What the plugin adds

The plugin is an [Agent Plugins v1](https://agent-plugins.org) package, which Hermes installs like any plugin. It adds:

- the SaveSlot MCP server (`https://api.saveslot.ai/mcp`, streamable HTTP), whose tools appear as `mcp__saveslot__*` (for example `mcp__saveslot__record_read`), the tool names of saveslot 0.5 and later;
- a `saveslot:saveslot` skill that tells the agent when SaveSlot fits, when to read, and when to record;
- a `saveslot:start-tracking` skill that sets up a new kind of record when you ask for one, and a `saveslot:progress-review` skill that builds a review or plan on your records, only reading.

You need a SaveSlot account: create one free at https://saveslot.ai when you sign in.

This is a community plugin by FluxVita Corporation, which runs SaveSlot. It is not made or endorsed by Nous Research.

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
hermes config set mcp_servers.saveslot.trust untrusted
```

A browser page opens: sign in to SaveSlot (or create a free account) and choose what Hermes may do: read, record, create slots, delete records, among the permissions the page lists. Hermes keeps the sign-in and refreshes it. Your `mcp_servers.saveslot` entry takes the place of the package's server, and with it the package's `trust: untrusted`; the second command puts it back, so Hermes still asks before each write. The skill stays. If the browser is on another device, use `hermes mcp login saveslot --flow device` and enter the code it shows on any device.

**Or use a token.** For a gateway or any machine without a browser, issue a token from the SaveSlot command line:

```sh
npm install -g @fluxvita/saveslot
saveslot login --profile cloud
saveslot connect http --profile cloud --name "Hermes Agent"
```

Save the token it prints in the active profile with `hermes config set SAVESLOT_TOKEN <token>`. The package's server sends it as a bearer header, only to `api.saveslot.ai`. The token can read, record and create tables, but not delete records unless you add `--scope +delete`; add `--scope read` instead to let Hermes read only. A connection's name stays taken after it is revoked, so a new token needs a new `--name` (`saveslot connection list` shows the names in use).

Then start a new session and ask, for example, "what did I spend on food this month?". You can see and revoke the connection on the My agents page at https://app.saveslot.ai.

## What the agent does with it

- **Reads** your records when you ask about your own numbers, progress or past, or want a plan or summary built on them.
- **Records** what you ask it to record or correct, and a new fact you mention that fits one of your tables. Hermes asks you to approve each write before it runs: once, for this session, or always, tool by tool. Since the server is untrusted, Hermes asks the same way before reads: it does not take a server's word that a tool only reads. In unattended runs (cron, a gateway with no one to ask) SaveSlot calls are refused. The reply says in one line what was recorded, so you can have it changed or undone.
- **In group chats** and anywhere else other people can read the replies, it uses SaveSlot only when you ask for it there.
- **Never records** what you only ask about, suppose or chat about, or what it inferred and you did not say.
- **Answers how a record came to be**: its history (who changed what, and when), how it stood at a past point, and the words or files it came from.
- **Brings in connected data**: when an app or device you connected to SaveSlot fits one of your slots, it adds that source's tables there as linked tables (read-only, kept up to date by the source) and tells you what it added; a connection limited to some slots cannot. Records it fetched from another tool or service in a batch are written by their source key, so bringing the same ones in again changes nothing.
- **Changes a table** you ask to change (a new field, a rename, a new description) and says what changed; a rename or a dropped table waits for your confirmation.
- **Creates new tables** when you ask to keep a new kind of record, then tells you the tables, fields and units it created; it asks first only when unsure you asked. Ask to see a draft first if you want one.
- **Removes** in three ways: a record you name as wrong is revoked (its history kept); "undo that change" takes back one write; "forget what I told you" shows what deleting those words would remove, and deletes only once you agree to that, with 24 hours to cancel. There is no bulk delete: it revokes only entries you name. To clear a table or your whole account, use https://app.saveslot.ai.

## Update or remove

```sh
hermes plugins update saveslot
hermes plugins remove saveslot
```

If you added the server for OAuth, remove it too: `hermes mcp remove saveslot`.

## Troubleshooting

- **`${SAVESLOT_TOKEN} in url/headers is not set`.** Neither way of connecting is set up: add the server with OAuth, or save `SAVESLOT_TOKEN` with `hermes config set`. Then start a new session.
- **Calls fail with an authorization error.** The connection was revoked or expired. OAuth: `hermes mcp reauth saveslot`. Token: issue a new one under a new name and replace the old value.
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

`catalog/plugin-catalog/saveslot.yaml` is this package's entry in the [hermes-agent](https://github.com/NousResearch/hermes-agent) plugin catalog (`hermes plugins install saveslot`). We submit it there by pull request, with `sha` set to the full commit of `main` being listed; every later release is a new pull request moving the pin, so `main` is never force-pushed. The MCP catalog (`optional-mcps/`) takes no new entries.

## Support

support@saveslot.ai, or https://saveslot.ai/support.

## License

Apache-2.0
