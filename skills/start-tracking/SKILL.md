---
name: start-tracking
description: Start keeping a new kind of record in the user's SaveSlot, such as expenses, workouts, weight, medication, reading, job applications or a project's tasks. Use when the user wants to start tracking, logging or keeping a record of something that none of their SaveSlot tables holds yet, asks whether SaveSlot can keep such a record, or their SaveSlot is empty and they ask how to begin.
---

# Start tracking something new

Sets up a place in SaveSlot for a new kind of record the user asked to keep, so every agent they use can record and answer from it.

## Tools

- `slot_list`: the slots and tables the user already has.
- `channel_list` and `channel_tables`: the apps and devices the user connected to SaveSlot, and the tables each offers (only where SaveSlot has data sources set up).
- `skill_read`: SaveSlot's guides to keeping a kind of record; with an id, the guide itself.
- `slot_create`: create the new slot.
- `slot_definition` and `slot_change`: add a table to a slot the user already has.
- `record_write`: record the first entries the user gave, after the slot exists.

The tools come from this plugin's `saveslot` MCP server. If they are missing, the connection is not set up: the `saveslot` skill says how to connect.

## Steps

1. **Look first.** Read the user's slots with `slot_list`. If an existing table already fits, say which one, and record there; nothing new is needed. If a slot of theirs covers the subject but has no table for it, add the table to that slot with `slot_definition` and `slot_change`, and record there. If an app or device the user connected already records this (`channel_list`), its tables go into a slot as linked tables, as the `saveslot` skill says under "Data from connected apps and devices"; when one they have not connected would, name it with the page where they connect it (`connect_at`).
2. **Look for a guide.** `skill_read` lists SaveSlot's guides and when each fits. If one fits, read it and create the slot it describes.
3. **Otherwise draft it small**: one slot with the fewest tables that hold what the user described; for each table, its fields, each field's type and unit (kg, min, the currency they used), and which fields every record needs; a one-sentence description of what the slot records and what not, which other agents read to pick where to write; and the time zone (ask if you do not know it). Name things in the user's words.
4. **Create it** with `slot_create` when the user asked to keep such records. Hermes asks the user to approve the call before it runs. Ask first only when you are unsure they asked for it (a mention, a question or a supposition is not asking), or when their words leave open something that changes the shape, such as one currency or several. Show the draft before creating only when they ask to see it.
5. **Record what they already said.** If the user gave entries while asking ("I spent 38 on lunch, start tracking my food spending"), record them once the slot exists, and say in one line what you recorded.
6. **Say what you created**: its tables, fields and units, so they can ask for changes.

When the connection cannot create slots (the tool says so), tell the user why: only a connection that can see every slot and holds the "Create slots" permission can create one. With a browser sign-in, they can widen the slots on the My agents page at https://app.saveslot.ai, or run `hermes mcp reauth saveslot` and keep "Create slots" ticked; a token's permissions cannot be changed, so they issue a new one.

## Output

After creating: the slot's name, its tables with their fields and units, what you recorded, and an example of how to record in it ("tell me 'ran 5 km in 28 minutes'").

## Examples

- "I want to start tracking my runs."
- "Help me keep a log of what I spend on the kids."
- "Can SaveSlot track my blood pressure readings?"
- "My SaveSlot is empty. Where do I start?"

## Not for

- Facts that fit a table the user has: record them as the `saveslot` skill says.
- Questions about records the user has: the `saveslot` skill, or `progress-review` for a review or plan.
