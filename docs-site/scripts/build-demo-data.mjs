#!/usr/bin/env node
/**
 * Build-time data generator for the in-browser routing playground.
 *
 * Reads the single sources of truth shipped with the repo:
 *   .agent/shared/routing.json          (curated routes + chains)
 *   .agent/shared/skills-manifest.json  (skill names + frontmatter triggers)
 *   .agent/agents/*.md                   (agent persona names)
 * and writes a compact snapshot to docs-site/public/routing-demo.json for
 * docs-site/.vitepress/theme/lib/router-lite.mjs to consume in the browser.
 *
 * Zero dependencies. Output is deterministic (no timestamps) so repeated
 * builds produce identical bytes. Generated file is gitignored.
 */
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
// docs-site/scripts/build-demo-data.mjs -> repo root is two levels up
const REPO_ROOT = resolve(HERE, '..', '..')
const SHARED_DIR = join(REPO_ROOT, '.agent', 'shared')
const AGENTS_DIR = join(REPO_ROOT, '.agent', 'agents')
const OUT_FILE = join(REPO_ROOT, 'docs-site', 'public', 'routing-demo.json')

function fail(message) {
  console.error(`[demo-data] ERROR: ${message}`)
  process.exit(1)
}

function readJson(file) {
  if (!existsSync(file)) fail(`missing required file: ${file}`)
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (error) {
    fail(`cannot parse ${file}: ${error.message}`)
  }
}

const routing = readJson(join(SHARED_DIR, 'routing.json'))
const manifest = readJson(join(SHARED_DIR, 'skills-manifest.json'))

if (!Array.isArray(routing.routes) || !Array.isArray(routing.chains)) {
  fail('routing.json must contain "routes" and "chains" arrays')
}
if (!Array.isArray(manifest.skills)) {
  fail('skills-manifest.json must contain a "skills" array')
}
if (!existsSync(AGENTS_DIR)) fail(`missing required directory: ${AGENTS_DIR}`)

const agents = readdirSync(AGENTS_DIR)
  .filter((name) => name.endsWith('.md'))
  .map((name) => name.slice(0, -3))
  .sort()

if (agents.length === 0) fail(`no agent personas found in ${AGENTS_DIR}`)

const payload = {
  schema: 'mega-mind-routing-demo/v1',
  route_count: routing.routes.length,
  chain_count: routing.chains.length,
  skill_count: manifest.skills.length,
  agent_count: agents.length,
  routes: routing.routes.map((route) => ({
    skill: route.skill,
    kind: route.kind ?? 'skill',
    phrases: route.phrases ?? [],
    ...(route.note ? { note: route.note } : {}),
  })),
  chains: routing.chains.map((chain) => ({
    name: chain.name,
    steps: chain.steps ?? [],
  })),
  agents,
  skills: manifest.skills.map((skill) => ({
    name: skill.name,
    triggers: skill.triggers ?? [],
  })),
}

mkdirSync(dirname(OUT_FILE), { recursive: true })
writeFileSync(OUT_FILE, `${JSON.stringify(payload)}\n`, 'utf8')

console.log(
  `[demo-data] wrote ${OUT_FILE} (${payload.route_count} routes, ${payload.chain_count} chains, ` +
    `${payload.skill_count} skills, ${payload.agent_count} agents)`,
)
