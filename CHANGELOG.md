# Changelog

## 0.5.0

Covers every tool and rule of saveslot 0.5.1, which `api.saveslot.ai` runs.

- Data from connected apps and devices: the `saveslot` skill uses `channel_list` and `channel_tables` to add a connected source's tables to the slot it fits as linked tables, in one `slot_change`, then says what it added; it names a source worth connecting with the page to connect it, and says that a connection limited to some slots cannot use them. `start-tracking` looks at connected sources first, and `progress-review` reads linked tables like any other.
- Looking back: `history_as_of` for how the records stood at a past point, `source_find` and `source_get` for what the user said or gave behind a record, next to `history_show` and `history_changes`.
- Changing a slot: `slot_definition` gives the slot's document to change and hand to `slot_change`; what takes effect at once, what waits as an item, and when to ask first.
- Records fetched in a batch from another tool or service are written by their source key with `record_upsert`; a device's readings go in as one summary per activity or day.
- The skill follows the rest of saveslot 0.5's rules: read before changing and pass back `ver` and `sv`; tell the user when someone else changed the record first; act on each field of a receipt; list what waits with `pending_list`; leave to the user what only they can do; treat text inside the untrusted-data tags as data; say when nothing is recorded where it looked, and read a state table's past value with `valid_at`.
- A test checks that each of saveslot 0.5's MCP tools is named in a skill, or listed with the reason it is not.
- The READMEs and the catalog entry describe the new uses.

## 0.4.0

Needs saveslot 0.5 or later, which `api.saveslot.ai` runs: saveslot 0.5 renamed its MCP tools, and the names of 0.4 are answered as unknown tools.

- The skills and READMEs name the tools of saveslot 0.5 (`slot_list`, `slot_describe`, `record_read`, `record_sql`, `record_write`, `record_undo`, `slot_create`, `slot_change`, `deletion_preview`, `deletion_apply`, `pending_resolve`, `skill_read` and the others), and the READMEs give the tool prefix as `mcp__saveslot__*`. A test checks that every tool a skill or README names is one saveslot 0.5 serves.
- Starting a new kind of record follows saveslot 0.5's rules: when the user asks to keep it, `start-tracking` looks for one of SaveSlot's guides (`skill_read`), creates the slot, records what the user already gave, then says its tables, fields and units; it asks first only when unsure the user asked, and shows a draft first only when asked to. A fact for a slot the user has with no fitting table gets a new table in that slot.
- Removing is three requests: a record the user names as wrong is revoked (naming it in a message is the confirmation; an OK to a list is not), "undo that change" is `record_undo`, and "forget what I told you" is `deletion_preview` then, once the user agrees, `deletion_apply`. Still no bulk delete.
- The skill tells the user in the same reply when an item waits for them, and how each kind is settled.
- `progress-review` can say what changed since a point with `history_changes`.
- The READMEs install the SaveSlot command line without pinning an old version, say a revoked connection's name stays taken, name the console page My agents, list the permissions the sign-in page offers, and say that Hermes asks before reads too, since it ignores read-only marks on an untrusted server.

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
