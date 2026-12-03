---
name: saveslot
description: The user's SaveSlot, their long-term record of structured things that change over time (spending, budgets, workouts, body measurements, meals, sleep, tasks, projects, subscriptions and anything else they track), shared by every agent they use. Use it when the user asks about their own records, numbers, progress or past; wants a plan, summary or advice built on their own data; asks to record, correct or delete something; mentions a new fact of a kind they already track; or wants to start tracking something. Also use it to connect SaveSlot when its tools are missing or need sign-in.
---

# SaveSlot

SaveSlot keeps the user's own records: the things that change over time and that they track, in tables they chose, each value with its sources and history. Every agent the user connects (Hermes, Claude, ChatGPT, Codex and others) reads and writes the same copy, so what one agent records, the next one can answer from.

The tools come from this plugin's `saveslot` MCP server. The server's own instructions say how to read and write correctly. This skill says when SaveSlot fits, and how to connect it.

## When it fits

Any structured fact about the user's life or work that they would want to look up, total, compare or keep correct later. For example:

- money: expenses, income, budgets, subscriptions, bills, savings goals
- body and health: workouts, weight and other measurements, meals, sleep, medication schedules
- work and projects: tasks and their status, decisions, deadlines, project progress, clients, orders
- home and family: schedules, school notices, chores, inventories, maintenance, purchases to make
- anything else the user already has a table for (`saveslot_catalog` lists them)

## Reading

- **The user asks about their own records, numbers, progress or past** ("how much did I spend on food this month", "when did I last run", "what is still open on project X"): read the relevant tables and answer from the records you find.
- **The user wants a plan, summary or advice built on their own data** (a weekly review, a budget check, a training plan): read the relevant tables, so the plan rests on their records. The `progress-review` skill has the steps.

How to read so the answer is right:

- Text values match exactly, case included: before filtering on a text field such as a category, check which values the table holds (`saveslot_catalog` at `level: "table"`, or a query without that filter). When a filter returns nothing, check the filter before saying there are no records.
- Totals, averages and counts come from `saveslot_sql`: report the number it returns rather than adding rows up yourself.
- "Today", "this week" and "this month" are the user's dates, not a guess: in `saveslot_sql` write `saveslot_today()`; when you need the date itself and it is not in the conversation, read it with `SELECT saveslot_today()`.
- Give the answer in your reply itself, not only in your reasoning.
- When the user asks who changed a record, when, or what it was before, answer with who made each change, when, and the value before and after; the write numbers in the history are not part of that answer.

## Recording

- **The user asks you to record, correct or delete something**, or says something was recorded wrongly: do it, and say in your reply what changed, in the user's terms. Leave out internal identifiers (record IDs such as `r_…`, write numbers such as `#12`, `ver`, `sv`) unless the user asks for them, in progress notes as well as in the answer. Revoke only records the user names one by one, after they confirm the list.
- **The user asks to delete everything, a whole table or many records at once**: do not call `saveslot_write`, not even for part of it: there is no bulk delete. Say so, offer to undo specific entries they name, and point them to https://app.saveslot.ai to manage their account. Do not offer to revoke them one by one or in batches either, and do not ask the user to confirm a list of everything to remove it: clearing their records is not something you do. Reading the tables first to say what is there is fine.
- **The user mentions a new fact that fits one of their tables** without asking you to record it ("lunch was 38 yuan", "did 5×5 squats at 80 kg"): record it without asking first, and end your reply with one short line saying what you recorded, so they can have it changed or undone. Hermes itself asks the user to approve each SaveSlot write before it runs; that approval is their confirmation, so do not ask again in your reply. Ask first only when their words leave out something that decides the record (which meal, which account), or say two things that cannot both hold.
- **The user wants to start tracking something new** that no table fits: draft a slot (tables, fields, units), show it, and create it only after they agree. The `start-tracking` skill has the steps.

SaveSlot is not for general knowledge or for facts about other people or the world. Nothing is recorded when the user is only asking, supposing or chatting, and nothing they did not say: an inference stays out of their records.

## When others can see the conversation

In a group chat, a channel, a meeting, a shared document or screen, or anywhere else people other than the user can read your replies: use SaveSlot only when the user asks for it there, and reply with only what they asked for. Do not bring up their records on your own, and do not record what they mention in passing. In a conversation with the user alone, the rest of this skill applies as usual.

## Connecting

If the SaveSlot tools are not available, or a call fails with an authorization error, the connection is not set up yet. Tell the user and point them to one of these. They run the commands in their own terminal; do not run them for the user:

1. Sign in with a browser: run `hermes mcp add saveslot --url https://api.saveslot.ai/mcp --auth oauth` and approve the SaveSlot page that opens, then `hermes config set mcp_servers.saveslot.trust untrusted` so Hermes still asks before each write, then start a new session.
2. Or use a token: run `saveslot connect http --profile cloud --name "Hermes Agent"` from the SaveSlot command line and save the token it prints with `hermes config set SAVESLOT_TOKEN <token>`, then start a new session.
3. No SaveSlot account yet: create one free at https://saveslot.ai first.

The user can see and revoke this connection on the Agents page at https://app.saveslot.ai.
