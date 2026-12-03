# Changelog

## 0.3.0

- Two more skills: `start-tracking` sets up a new kind of record (find a fitting table, draft a slot in plain words, create it only after the user agrees, then record what they already said), and `progress-review` builds a review or plan on the user's records (totals from `saveslot_sql`, the period before for comparison, gaps named; it only reads). The `saveslot` skill points to both.
- The server is marked `trust: untrusted`, so Hermes asks the user to approve each SaveSlot write (once, for the session, or always) and refuses writes in unattended runs. The skill and README say so, and the OAuth setup adds `hermes config set mcp_servers.saveslot.trust untrusted`, since the entry `hermes mcp add` writes takes the place of the package's server and its trust setting. A token is saved with `hermes config set SAVESLOT_TOKEN`.
- Only the plugin catalog entry is kept: the Hermes MCP catalog takes no new entries.
- The README says what the plugin does, with example prompts, the account it needs, and links to the privacy policy, the terms and support. The catalog entry describes the three skills.

## 0.2.0

- A fact the user mentions that fits one of their tables is recorded without asking first, and the reply says in one line what was recorded, so they can have it changed or undone. In a group chat, a channel, a meeting or anywhere else people other than the user can read the replies, the skill uses SaveSlot only when the user asks for it there, and replies with only what they asked for.
- The skill's description names what the user tracks and when to use it (questions about their own records, a plan or advice built on their data, a new fact they mention), as in the other SaveSlot plugins.

## 0.1.0

- First release: the SaveSlot MCP server (`https://api.saveslot.ai/mcp`, a `SAVESLOT_TOKEN` bearer token, or an OAuth sign-in through `hermes mcp add`) and a `saveslot` skill that says when SaveSlot fits, when to read, and when to offer to record.
