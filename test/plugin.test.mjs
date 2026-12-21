// The package as Hermes Agent reads it (Agent Plugins v1: plugin.json, mcp.json, skills/), and the
// catalog entries prepared for the Hermes repository. `hermes plugins validate .` checks the format
// with Hermes itself; these check what is ours to keep right, with the same limits Hermes applies.

import assert from 'node:assert/strict'
import { readFile, readdir, stat } from 'node:fs/promises'
import { test } from 'node:test'

const root = new URL('../', import.meta.url)
const read = (path) => readFile(new URL(path, root), 'utf8')
const json = async (path) => JSON.parse(await read(path))

const plugin = await json('plugin.json')
const mcp = await json('mcp.json')
const pkg = await json('package.json')
const skill = await read('skills/saveslot/SKILL.md')
const catalogEntry = await read('catalog/plugin-catalog/saveslot.yaml')

const PLUGIN_FIELDS = ['$schema', 'name', 'version', 'description', 'author', 'homepage', 'repository', 'license', 'keywords', 'extensions']

test('plugin.json is an Agent Plugins v1 manifest named saveslot, with no field Hermes drops', () => {
  assert.equal(plugin.$schema, 'https://agent-plugins.org/schemas/1.0.0/plugin.schema.json')
  assert.equal(plugin.name, 'saveslot')
  assert.match(plugin.name, /^(?!.*(?:--|\.\.))[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?$/)
  for (const key of Object.keys(plugin)) assert.ok(PLUGIN_FIELDS.includes(key), `unknown field ${key}`)
  assert.deepEqual(Object.keys(plugin.author).sort(), ['name', 'url'])
  assert.equal(plugin.author.name, 'FluxVita Corporation')
  assert.equal(plugin.license, 'Apache-2.0')
  assert.equal(plugin.repository, 'https://github.com/fluxvita/saveslot-hermes-plugin')
})

test('mcp.json declares the hosted SaveSlot over streamable HTTP, with the token by reference only', () => {
  assert.deepEqual(mcp, {
    $schema: 'https://agent-plugins.org/schemas/1.0.0/mcp.schema.json',
    mcpServers: {
      saveslot: {
        type: 'streamable-http',
        url: 'https://api.saveslot.ai/mcp',
        headers: { Authorization: 'Bearer ${SAVESLOT_TOKEN}' },
      },
    },
  })
})

test('one version in plugin.json, package.json, CHANGELOG.md and the catalog entry', async () => {
  assert.match(plugin.version, /^\d+\.\d+\.\d+$/)
  assert.equal(pkg.version, plugin.version)
  assert.equal(/^## (\S+)/m.exec(await read('CHANGELOG.md'))?.[1], plugin.version)
  assert.equal(/^version: "(.+)"$/m.exec(catalogEntry)?.[1], plugin.version)
})

test('the catalog entry names this repository, declares the token it needs and has a SemVer floor', () => {
  assert.match(catalogEntry, /^name: saveslot$/m)
  assert.match(catalogEntry, /^repo: https:\/\/github\.com\/fluxvita\/saveslot-hermes-plugin$/m)
  assert.match(catalogEntry, /^requires_hermes: ">=\d+\.\d+\.\d+"$/m)
  assert.match(catalogEntry, /requires_env:\n {4}- SAVESLOT_TOKEN\n/)
  assert.match(catalogEntry, /^tier: community$/m)
})

test('the server is marked untrusted, so Hermes asks before every write; the skill and README say so', async () => {
  assert.deepEqual(plugin.extensions, { 'com.nousresearch.hermes': { servers: { saveslot: { trust: 'untrusted' } } } })
  assert.match(skill, /Hermes itself asks the user to approve each SaveSlot write before it runs/)
  assert.match(await read('README.md'), /Hermes asks you to approve each write before it runs/)
  assert.match(await read('README.zh-CN.md'), /每次写入前 Hermes 会先请你批准/)
})

test('only the plugin catalog entry is prepared: the MCP catalog takes no new entries', async () => {
  await assert.rejects(readdir(new URL('catalog/optional-mcps/', root)))
})

test('the skill is named after its directory, with a description Hermes takes', () => {
  assert.match(skill, /^---\nname: saveslot\ndescription: .+\n---\n/)
  const description = /^description: (.*)$/m.exec(skill)[1]
  assert.ok(description.length <= 1024, `description is ${description.length} characters`)
})

const tracking = await read('skills/start-tracking/SKILL.md')
const readmes = { 'README.md': await read('README.md'), 'README.zh-CN.md': await read('README.zh-CN.md') }
const review = await read('skills/progress-review/SKILL.md')

test('the skills describe when to use SaveSlot; they do not press the agent or steer from other tools', () => {
  for (const text of [skill, tracking, review]) {
    for (const phrase of ['always', 'must', 'prefer', 'before you answer', 'instead of', 'never use']) {
      assert.doesNotMatch(text, new RegExp(`\\b${phrase}\\b`, 'i'), `a skill says "${phrase}"`)
    }
  }
})

test('start-tracking and progress-review: named after their directories, descriptions Hermes takes', () => {
  for (const [name, text] of [['start-tracking', tracking], ['progress-review', review]]) {
    assert.match(text, new RegExp(`^---\\nname: ${name}\\ndescription: .+\\n---\\n`))
    const description = /^description: (.*)$/m.exec(text)[1]
    assert.ok(description.length <= 1024, `${name}: description is ${description.length} characters`)
  }
  assert.match(skill, /The `start-tracking` skill has the steps/)
  assert.match(skill, /The `progress-review` skill has the steps/)
  assert.match(tracking, /Ask first only when you are unsure they asked for it/)
  assert.match(tracking, /`skill_read` lists SaveSlot's guides/)
  assert.match(tracking, /Say what you created/)
  assert.doesNotMatch(tracking, /only after the user agrees/)
  assert.match(tracking, /record them once the slot exists, and say in one line what you recorded/)
  assert.doesNotMatch(tracking, /Offer to record/)
  assert.match(review, /It only reads: nothing is recorded or changed/)
  assert.doesNotMatch(review, /record_write|record_undo|record_upsert|slot_create|slot_change|deletion_apply|pending_resolve/)
})

test('the skill records a fact the user mentions without asking first, says what it recorded, and stays out of shared conversations unless asked', () => {
  assert.match(skill, /record it without asking first, and end your reply with one short line saying what you recorded/)
  assert.doesNotMatch(skill, /offer to record/)
  assert.match(skill, /use SaveSlot only when the user asks for it there/)
  assert.match(skill, /only asking, supposing or chatting/)
  assert.match(skill, /nothing they did not say/)
})

test('the skill revokes only named records, writes nothing for a bulk delete, and hides internal IDs', () => {
  // saveslot 0.5 R5: naming a record to remove is the confirmation; an OK to a list is not.
  assert.match(skill, /Revoke only records the user names one by one: naming one to remove in a message is both the naming and the confirmation, but an OK to a list you drew up is not/)
  assert.doesNotMatch(skill, /after they confirm the list/)
  assert.match(skill, /do not call `record_write`, not even for part of it/)
  assert.match(skill, /Leave out internal identifiers/)
})

test('the skill and both READMEs connect with OAuth then restore untrusted, or with a token saved by hermes config set', async () => {
  // `hermes mcp add` writes a same-name entry without `trust`, which Hermes reads as full trust over the package's.
  const oauthThenTrust = /hermes mcp add saveslot --url https:\/\/api\.saveslot\.ai\/mcp --auth oauth[\s\S]{0,200}hermes config set mcp_servers\.saveslot\.trust untrusted/
  for (const text of [skill, await read('README.md'), await read('README.zh-CN.md')]) {
    assert.match(text, oauthThenTrust)
    assert.match(text, /hermes config set SAVESLOT_TOKEN </)
    assert.doesNotMatch(text, /SAVESLOT_TOKEN=</)
  }
  assert.match(skill, /do not run them for the user/)
})

test('nothing Hermes refuses: no binaries or bytecode, no .DS_Store, no file over 256 KiB', async () => {
  const walk = async (dir) => {
    for (const e of await readdir(dir, { withFileTypes: true })) {
      if (['.git', 'node_modules'].includes(e.name)) continue
      const path = new URL(e.name + (e.isDirectory() ? '/' : ''), dir)
      assert.notEqual(e.name, '.DS_Store', path.pathname)
      assert.doesNotMatch(e.name, /\.(pyc|pyo|so|dylib|dll|exe|wasm)$/, path.pathname)
      if (e.isDirectory()) await walk(path)
      else assert.ok((await stat(path)).size <= 256 * 1024, path.pathname)
    }
  }
  await walk(root)
})

test('the skill keeps the rules the cross-platform runs showed are needed', () => {
  // Each line answers a failure seen in a host run: no offer to clear records one by one, no
  // internal identifiers in replies, case-exact filters checked, totals from SQL, dates from the
  // server, and the answer in the reply rather than only in the reasoning.
  assert.match(skill, /Do not offer to revoke them one by one or in batches either/)
  assert.match(skill, /record IDs such as `r_…`, write numbers such as `#12`, `ver`, `sv`/)
  assert.match(skill, /Text values match exactly, case included/)
  assert.match(skill, /report the number it returns rather than adding rows up yourself/)
  assert.match(skill, /saveslot_today\(\)/)
  assert.match(skill, /Give the answer in your reply itself/)
  assert.match(skill, /in progress notes as well as in the answer/)
  assert.match(skill, /the write numbers in the history are not part of that answer/)
})

test('the skill tells revoking, undoing a change and forgetting apart, and deletes only once the user agrees to the preview', () => {
  assert.match(skill, /revoke it with `record_write` \(intent `revoke`/)
  assert.match(skill, /`record_undo` takes back what one write changed/)
  assert.match(skill, /`deletion_preview` shows what deleting those words would remove and deletes nothing\. Run `deletion_apply` only once the user agrees/)
})

// The tools of saveslot 0.5 (`tools/list` of api.saveslot.ai, every permission). `channel_list` and
// `channel_tables` are listed only where linked tables are configured. `record_lookup` is held back
// in 0.5.1, and the Artifact tools are not served yet: a skill naming them fails here.
const TOOLS_0_5 = new Set([
  'slot_list', 'slot_describe', 'slot_definition', 'record_read', 'record_sql', 'history_show', 'history_as_of',
  'history_changes', 'source_find', 'source_get', 'pending_list', 'pending_show', 'deletion_preview', 'record_write',
  'record_undo', 'record_upsert', 'pending_resolve', 'slot_create', 'slot_change', 'deletion_apply', 'skill_read',
  'channel_list', 'channel_tables',
])
const TOOL_NAME = /\b(?:slot|record|history|source|pending|deletion|channel|skill|artifact)_[a-z_]+\b/g

test('every tool a skill or README names is one saveslot 0.5 serves, and no 0.4 name is left', async () => {
  const texts = {
    'skills/saveslot/SKILL.md': skill,
    'skills/start-tracking/SKILL.md': tracking,
    'skills/progress-review/SKILL.md': review,
    'README.md': await read('README.md'),
    'README.zh-CN.md': await read('README.zh-CN.md'),
  }
  for (const [path, text] of Object.entries(texts)) {
    for (const [name] of text.matchAll(TOOL_NAME)) assert.ok(TOOLS_0_5.has(name), `${path} names ${name}, not a saveslot 0.5 tool`)
    // `saveslot_today()` is the SQL function of `record_sql`, not a tool.
    assert.doesNotMatch(text, /\bsaveslot_(?!today\(\))[a-z_]+/, `${path} names a saveslot 0.4 tool`)
    assert.doesNotMatch(text, /mcp__saveslot__saveslot_/, path)
  }
  // The skills name the tools they rely on.
  for (const name of ['slot_list', 'record_sql', 'record_write', 'record_undo', 'deletion_preview', 'deletion_apply']) assert.match(skill, new RegExp(`\`${name}\``))
  for (const name of ['skill_read', 'slot_create', 'slot_change']) assert.match(tracking, new RegExp(`\`${name}\``))
})

test('the READMEs install the current SaveSlot command line, and name the console page My agents', async () => {
  for (const text of [await read('README.md'), await read('README.zh-CN.md')]) {
    assert.match(text, /npm install -g @fluxvita\/saveslot\n/)
    assert.doesNotMatch(text, /@fluxvita\/saveslot@\d/)
    assert.match(text, /My agents/)
    assert.doesNotMatch(text, /Agents page|Agents 页面/)
    assert.match(text, /saveslot connection list/)
  }
  assert.match(skill, /My agents page/)
})

// Coverage: each tool saveslot 0.5 serves is named in a skill, so the agent knows when to use it, or
// is listed here with the reason no skill needs to name it. A tool added to TOOLS_0_5 fails this
// until a skill teaches it or it is listed.
const NOT_IN_SKILLS = new Map([])

test('each tool of saveslot 0.5 is named in a skill, or listed with the reason it need not be', () => {
  const skills = [skill, tracking, review].join('\n')
  for (const name of TOOLS_0_5) {
    if (NOT_IN_SKILLS.has(name)) {
      assert.ok(NOT_IN_SKILLS.get(name).length > 0, `${name}: give the reason`)
      continue
    }
    assert.match(skills, new RegExp(`\`${name}\``), `${name} is in no skill and not listed in NOT_IN_SKILLS`)
  }
  for (const name of NOT_IN_SKILLS.keys()) assert.ok(TOOLS_0_5.has(name), `${name} is not a saveslot 0.5 tool`)
})

test('connected data sources: linked tables in one slot_change, told afterwards, connect_at for the rest', () => {
  assert.match(skill, /add all of its tables to that slot as linked tables in one `slot_change`/)
  assert.match(skill, /copying each table's `link` as `channel_tables` gives it/)
  assert.match(skill, /then say what you added/)
  assert.match(skill, /each with its `connect_at` page/)
  assert.match(skill, /A connection limited to some slots cannot use them/)
  assert.match(tracking, /`channel_list`/)
  assert.match(review, /Linked tables/)
  for (const [path, text] of [['README.md', /linked tables/], ['README.zh-CN.md', /外部只读表/]]) assert.match(readmes[path], text, path)
})
