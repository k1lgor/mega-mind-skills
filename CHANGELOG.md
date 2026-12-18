# Changelog

All notable changes to this project will be documented in this file.

## [1.2.1] — 2026-12-18

### 🖥️ Docs fix: Workflow Chains rendering in Reference

- **`scripts/render-skills.py` (`render_workflow_chains`) now emits a wrapped list** — `- **Chain** — \`step\` → \`step\` → …` with each step as its own inline-code token — instead of a two-column table whose single nowrap code cell crushed the Chain column to one-character wrapping and clipped the Steps column.
- `docs-site/reference.md` gains a **`## Workflow Chains`** heading and a one-line intro (also now in the on-page outline); its intro wording and the README reference pointer changed from "table" to "list". The generated region was re-rendered, the site rebuilt, and the page verified at 1440 px and 390 px with no horizontal overflow.

## [1.2.0] — 2026-12-18

### 🖥️ New VitePress site + live in-browser routing playground

- **Replaced MkDocs Material with [VitePress](https://vitepress.dev/) 1.6.4** and a custom dark-first editorial theme in `docs-site/`: self-hosted Geist + Geist Mono, Phosphor icons, one chartreuse accent on obsidian neutrals, full dark/light palettes, local search, sidebar/outline, and docs-page restyling. `mkdocs.yml` removed; `site/` remains the Pages build output.
- **New landing page** (`docs-site/index.md` + Vue components): hero with copyable `uvx mmo init`, terminal `mmo route` artifact, stat strip (53 skills / 11 personas / 9 workflows / 11 chains / 78 curated phrases), asymmetric bento feature grid, catalog tables (generated `category-table` region preserved), quick start, compatibility, release notes.
- **Live routing playground** — `RoutePlayground.vue` + `theme/lib/router-lite.mjs` run the same deterministic precedence as `mmo route` entirely in the browser (no model call, no network). Build-time `docs-site/scripts/build-demo-data.mjs` snapshots `routing.json`, `skills-manifest.json` and agent names into `docs-site/public/routing-demo.json` (gitignored). Differentially tested against the Python router: **1,054/1,054 prompts matched exactly** (target, kind, layer, chain, deferred_to, reason).
- **Site toolchain** pinned in `package.json` / `package-lock.json` (`docs:dev`, `docs:build`, `docs:preview`); local dev at `http://localhost:5173/mega-mind-skills/`, build → `site/`. `.gitignore` now covers `node_modules/`, `docs-site/.vitepress/{cache,dist}/`, `docs-site/public/routing-demo.json`, `.playwright-mcp/`.
- **CI**: `validate.yml` and `deploy-site.yml` switched to Node 24 + `npm ci` + `npm run docs:build` (pinned Node setup, npm cache, expanded path triggers); deploy triggers include routing data and agent files.

### 🔀 Routing

- **All 11/11 chains are now signal-selectable**: `CHAIN_SIGNALS` gained `Skill Evolution` (`existing skill updates`, `evolve a skill`, …) and `High-Complexity Multi-Agent` (`multi-faceted`, `high complexity`, `multi perspective`, …) — previously only 9 of 11 could ever be chosen.
- **Singular named-test requests route**: `"write a unit test"`, `"write an integration test"`, `"write an e2e test"`, `"e2e test the checkout"` now resolve to `test-genius` / `e2e-test-specialist` with `layer: test-type`; `write tests` still goes to `test-driven-development`.
- **Project-local routing data is honoured**: `find_shared_dir()` walks up from cwd for `<layout>/shared/routing.json` (`.agent`, `.pi`, `.claude`, `.codex`, `.opencode`, `.github`) before falling back to packaged assets; the upward walk was previously dead in every install.
- Unrouted `mmo route --json` now includes `reason`; unmatched-failure wording distinguishes reported root causes from unknown ones; `Decision.layer` / `None` docs aligned with actual behavior.

### 🛡️ Installer, validator & tests

- **`mmo init` creates non-existent nested target directories** for every platform flag (`--claude`/`--opencode`/`--codex`/`--pi` previously failed with `WinError 3`; `--copilot` only worked by accident).
- **`verify_install` / `mmo doctor` no longer trusts the installed manifest**: it hashes the installed `<platform>/shared/skills-manifest.json` against the packaged manifest and reports `manifest mismatch` on tamper/staleness before checking skill hashes.
- **Gold Standard trigger mix enforced**: `validate-skill-system.py` now requires ≥1 slash command, ≥2 natural-language phrases and ≥2 keyword triggers per skill; all 53 skills brought into compliance (41 frontmatters updated, closing 25 missing slash commands and 30 short keyword counts). `skill-stocktake` is now **2.1.0** with its changelog reordered and description reduced to 3 sentences.
- Validator changelog rule now reads every row and errors when a lower row is newer than the top row; OK messages use dynamic counts; missing-git EOL check reports a WARNING (no silent OK).
- `render-skills.py` errors on missing generated-region markers and unresolved routing targets (removed dead `REGION_RE`).
- **Tests grew 54 → 103**: CLI `init`/`doctor`/`check --help`/`python -m mega_mind --version`, `_find_repo_root`/`_which`/`_ensure_utf8_streams`, project-local discovery across six layouts, singular named tests, all 11 chains selectable, tampered-manifest detection, nested non-existent target installs, plus `[tool.pytest.ini_options]` `pythonpath = ["src"]`.

### 🐞 Corpus, docs & examples

- `database-migrations` unbalanced code fence fixed (bash block was closed with two backticks, swallowing the rest of the file); 15 skills moved `## Performance & Cost` to the canonical position before Examples; 8 legacy `1.0.0 | —` changelog dates given ISO dates; 3 repo-root-relative links made relative; `multi-plan` dependency list corrected (agent persona removed from skill dependencies).
- `mega-mind` examples and Workflow Chain Selection Guide reconciled with live routing (CLASSIFY rows, literal `mmo route` probes, Bug Fix chain's `continuous-learning-v2` step, `search-first` head); dead `/incident` and `/release` workflow commands replaced with real triggers; README lists all 11 canonical chains; docs-site index separates 9 workflows from 11 chains; version enumerations include `skill-stocktake` 2.1.0.
- `docs/routing-tests.md` gains a "Not replayable" caveat for the 2026-10-14 manual runs; `docs-site/reference.md` intro clarifies which tables are generated; publish workflow hardened (confirm gate, tag shape and tag==pyproject version guard, corrected PyPI URL, permissions/concurrency); one-off `fix-*.py` scripts and `backup-task-state.sh` marked legacy/one-off.

## [1.1.0] — 2026-11-11

### ✅ Executable routing tests (replaces hand-scored fixtures)

- **New `mega_mind/router.py`** — a deterministic router over the shipped data
  (`routing.json`, `skills-manifest.json`, agent filenames). No model call, no network, so
  routing decisions are reproducible. It implements the precedence the orchestrator only
  documented before: explicit persona invocation, named test type over generic "write
  tests", debugging-first for failures with an unknown root cause, longest routing
  phrase, unambiguous frontmatter-trigger fallback, then chain selection.
- **New `mmo route "<request>"`** (`--json` for machine output). Exits 1 when unrouted.
  This is the executable counterpart of the `/mega-mind route <request>` the docs already
  referenced.
- **New `tests/test_router.py` (42 tests)** — asserts that all **78** curated routing
  phrases reach their documented target *and layer*, that all **53** skills and all **11**
  agents are reachable from a real prompt, that the eight documented agent-vs-skill
  collisions resolve to the documented layer, that the six prompt-level fixture cases in
  `docs/routing-tests.md` behave as recorded, and that an installed tree is routable.
  Mutation-checked: removing the test-type table, the failure signals, or the persona table
  each flips the assertion that covers it.
- **Two routing gaps the tests exposed and closed:**
  - A whole-chain request with no matching phrase (`"build a CSV export feature end-to-end"`)
    returned *unrouted*. It now selects the chain and starts at its head (`search-first`).
  - **All three of `mega-mind`'s own published examples** (`OAuth feature`, `"Users are
    randomly getting logged out"`, `"Make the app faster"`) matched no routing data at all.
    They now route as documented — via a feature verb+noun rule, a session-failure signal,
    and an ambiguous-performance rule that profiles before choosing a specialist.
- **Fixed: CLI crashed on non-UTF-8 consoles.** `mmo route` printed a `→` glyph and `mmo
  init` prints emoji; on a cp1251/cp437 console both raised `UnicodeEncodeError` *after*
  doing their work, losing the answer. Streams are now reconfigured to UTF-8 with
  replacement at startup, `route` output is ASCII, and a subprocess test pins the behaviour
  under `PYTHONIOENCODING=cp1251`.

### 🔗 Routing layer (from the same audit)

- `mega-mind` **2.1.5**: the precedence rules now have an executable implementation and a
  deterministic cross-check documented beside the routing matrix.
- `mega-mind` **2.1.4**: CLASSIFY covers the five agent routes that were matrix-only and
  points whole-chain selection at the Workflow Chain Selection Guide (four chain-start
  personas were otherwise unreachable); k8s deploy ownership split from generic CI/CD;
  `search-first` scoped to non-trivial work, resolving its contradiction with the
  over-orchestration anti-pattern; Example 1 aligned with the canonical Z-Pattern chain.
- **Validator hardened:** routes are now kind-aware (a `kind: skill` route can no longer
  target an agent), every skill-routed phrase is checked against its target's frontmatter
  triggers, and a skill with an unparseable changelog table no longer passes silently.

## [1.0.5] — 2026-10-14

### 🧪 Agent Hardening: eight more personas

- **Audited the remaining 8 agents** (prompt suites, 32 briefings, one subagent per agent) plus a governance-keyword scan. Found: a **dead cross-reference** (`tech-lead` still linked `api-designer`, renamed to `backend-architect` in v0.7.0 — invisible to CI); `approval` absent in 7 of 8 files, `cost` in 6, `out of scope` in 7; **no cross-references at all** in `security-reviewer`, `data-privacy-officer` and `incident-commander`; and domain gaps — `planner` had no unknowns/buffer/critical-path/capacity handling, `tech-lead` no delegation/consensus/stakeholder vocabulary, `security-reviewer` no risk-acceptance or false-positive discipline (its "never flag without fixing" rule blurred reviewer and fixer), `data-privacy-officer` no DSAR or lawful-basis handling, `incident-commander` no comms cadence or handover, `release-manager` no go/no-go gate, smoke test or freeze rule, `qa-engineer` no exit criteria and an Activation claiming three other skills' routes, `code-reviewer` no verdict/ownership discipline.
- **Fixes applied:** `tech-lead` gained **Delegation & Alignment** (named owner per task, decide in writing, stakeholder updates, architecture decisions route to `architect`) with its three stale refs and a duplicated Decision Framework removed; `release-manager` gained the **go/no-go Release Gate** (7 rows: changelog + migration guide, zero unreviewed commits, rehearsed rollback, smoke tests on the shipping candidate, freeze window, 24h on-call coverage, named sign-off); `security-reviewer` gained **Remediation & Re-Review** (rotate-then-purge for leaked secrets, mandatory independent re-review, no self-approval) and risk-acceptance/false-positive rules; `data-privacy-officer` gained **DSAR** and **Lawful Basis** sections; `incident-commander` gained **Communications Cadence** (5-minute first update, 15/30/60-minute cadence, 6-hour handover); `planner` gained **Unknowns and Buffers** (spikes for unknowns, 20%/50% buffer, capacity check) and **Critical Path and Milestones**; `qa-engineer` gained a **Scope Boundary** and **Exit Criteria and Defect Lifecycle**; `code-reviewer` gained **Verdict and Ownership**.
- **New validator check `agent_refs`:** hyphenated backticked tokens inside agent personas must resolve to a skill, agent or workflow — the class of rot that let `api-designer` survive unnoticed. `load_json` also now fails with a readable message instead of a traceback, and `check_version` gained its missing type guard. The validator runs 11 checks.
- **Re-run evidence:** 29/32 → **31/32**, the remaining miss being a rubric artefact (the fix deliberately changed tech-lead's correct answer for architecture decisions). Newly written rules surfaced verbatim in the answers — rotate-then-purge, "I cannot self-approve", risk acceptance with owner and revisit date, the one-month DSAR clock, the six-hour handover, "the changelog is one of seven gates", on-call coverage. `planner`'s estimate additions were verified separately (see below).
- **Planner estimate suite - the last verification gap closed:** five estimate-shaped briefings (the earlier probes asked about routing and escalation, never about estimating, so the new rules had no reason to appear) confirmed them in behaviour: *"inventory of unread systems; then estimate the dependency chain with timeboxed spikes, never silent smalls"* and *"unresolved unknowns cap confidence, resolving spikes raise it"* (unknowns), *"state capacity and a 20-50% buffer"* (buffer), *"recompute effective capacity (~2.5 engineers after on-call, reviews, commitments); validate the critical path fits it or name the slip"* (capacity + critical path), *"re-estimated on change"* (re-estimation). 4 of 5 passed; the single miss was a rubric keyword artefact (the answer gated on a contract-freeze milestone and re-estimation without using the words unknown, spike or buffer), not an absent behaviour.

### 🧪 Agent Hardening: architect

- Prompt-testing `architect` (12 briefings, 3 batched agents) plus a keyword scan found: **no cost or operational-burden axis** in a five-axis decision framework whose own escalation list is irreversible infrastructure (the one gap the model did *not* compensate for — the cost probe drew no cost reasoning at all); a checklist item demanding a rollback/migration path that the ADR template had **no field to record**; no rule for decisions **overridden** by a human (justification-only ADRs permitted); `Proposed / Accepted / Superseded` with **no deciders and no superseded-by link**; contradictory alternative counts (2-4 vs 2-3); no Failure Modes section, unlike the other agents; and tools limited to documents nowhere stated. Fixes: cost/ops-burden and team-familiarity axes added (with "state the data, or mark it unknown"); override rule added to the framework plus two anti-patterns (no cost-free recommendation, no justification-only ADR); the ADR template gains **Deciders** and **Migration / Rollout** fields and a superseded-by slot; the alternative range is unified to 2-4; a **Failure Modes** table is added (override, conflicting patterns, cost rejection, unscorable option, superseding a wrong decision); the output contract now states documents-only with an explicit implementation handoff (`planner` → `tech-lead`/`executing-plans`); the flagship example is now a Kafka event-bus ADR carrying its own cost and rollout numbers; and three cost/owner/override items were added to the checklist.

### 🧪 Agent Hardening: adversarial-tester

- Prompt-testing `adversarial-tester` (10 briefings, 3 batched agents) exposed real defects in the agent spec: **zero** occurrences of approval, consent, rollback, backup, rate limit, cost, secrets, canary, isolation or downtime across 131 lines, for an agent holding `Bash`/`Write` tools and a mandate to break systems; an unsound rule ("fuzz OOMs the harness → the test found a vulnerability"); a self-DoS instruction (100+ parallel requests) with no ceiling; grep-based self-verification that a report's *wording* can satisfy; and six escalation triggers with no destination skill. Fixes: new **Safety & Authorization** section (written approval, isolated environments, abort/rollback plan, no live credentials, rate/cost ceilings, third-party authorisation), escalation triggers now name their target (`architect`, `incident-commander`, `debugging`, `security-reviewer`, `performance-profiler`, `observability-specialist`), the OOM row now distinguishes a test-rig limit from a product vulnerability, self-verification checks artefacts instead of grep counts, the surface-risk vs finding-severity scales are disambiguated, and the description's dangling pronoun is fixed.

### 🔗 Routing Layer Consistency (gaps closed)

- **All 37 routing-matrix phrases are now also frontmatter triggers** (31 skills, each bumped and changelogged): skill-level selection by a host agent now reaches the same target the orchestrator matrix does.
- **Three skills gained matrix routes:** `brainstorming`, `writing-plans`, and `finishing-a-development-branch` were reachable only via frontmatter triggers. `routing.json` now holds **57 routes**.
- **Natural k8s wording:** `deploy to kubernetes` added to the `k8s-orchestrator` route — previously only `deploy to k8s` matched, so plain wording fell through to `ci-config-helper`.
- **Workflows discoverable:** `mega-mind` (2.1.3) now lists all nine named workflows beside `execute <workflow>`, which previously named none of them.

### 🔧 Routing Fallback Precision

- **CLASSIFY precedence rules added** (mega-mind **2.1.1 → 2.1.2**): a failing behaviour with an unknown root cause routes to `debugging` before any platform or domain skill; a named test type (`unit tests` / `integration tests` / `e2e tests`) beats the generic `write tests` phrase; the DevOps bucket is split into provisioning (`infra-architect`), container build (`docker-expert`), and cluster/workload failure (`k8s-orchestrator`) instead of reading as an ambiguous priority chain. Matching `note` fields added to the four affected routes in `.agent/shared/routing.json`.
- **Prompt-level routing fixture added:** `docs/routing-tests.md` records six prompt → expected-route cases — including the no-phrase fallback and a `When NOT to Use` re-route case — plus a results table for per-release regression runs. Deterministic routing checks remain in the validator/CI.

---

## [1.0.4] — 2026-10-14

### 🔧 Skill Routing & Instinct-Chain Fixes

- **Zero trigger collisions, machine-enforced:** Removed 11 colliding trigger phrases (10 distinct) across 10 skills — `architectural decision`, `code review`, `design system` (×2), `component design`, `eval harness`, `LLM-as-judge`, `implement the plan`, `roadmap`, `write tests`, bare `workflow` — each resolved in favor of the skill the curated routing matrix already targets; `tech-lead` gained `design system` so frontmatter and matrix now agree everywhere. The 13 touched skills were bumped (2.0.0 → 2.0.1; mega-mind 2.1.0 → 2.1.1) with dated changelog rows. The validator's `trigger_collision` check was promoted from WARNING to **ERROR** — routing ambiguity can no longer ship.
- **Instinct chain made install-safe:** `mega-mind` (3 instruction sites), `skill-generator`, and `continuous-learning-v2` previously instructed agents to read/write `.agent/instincts/{personal,observations,evolved}/` and `.agent/evals/scores/` — directories that do not ship with an install. Instinct *reads* are now conditional (skip silently when the directory is absent), `continuous-learning-v2` bootstraps the directories with `mkdir -p` on first use, and instinct-evolution steps are conditional on instinct sources existing.

### 🌐 LF Line Endings Everywhere (structurally enforced)

- **`.gitattributes` added:** `* text=auto eol=lf` — checkout and commit are LF on every platform, overriding `core.autocrlf` in either direction.
- **Converted 116 files to LF;** all 189 tracked files are LF-clean.
- **New validator check `eol`:** fails validation if any tracked text file contains CRLF (the validator now runs 10 checks, all passing).
- **Writers fixed at the source:** `build-manifest.py`, `render-skills.py`, `validate-skill-system.py`, `installer.py` (hook + agent-frontmatter writes), and the three `fix-*.py` scripts now write with `newline="\n"` — Python's Windows default (\n → CRLF on write) was silently re-introducing CRLF after every regeneration.
- **Housekeeping:** `.gitignore` also ignores `src/mega_mind/assets/evals/` (mirror of `.agent/evals/`); `validate.yml` now watches `.gitattributes`.

### 📦 Version & Docs

- `pyproject.toml` 1.0.3 → **1.0.4** with `__init__.py` fallback in sync (validator-enforced). README, USAGE, AGENTS.md, and docs-site version claims updated to **1.0.4** — the docs title had been stale at v1.0.1 since v1.0.2.

---

## [1.0.3] — 2026-08-11

### 🔧 Fix: PyPI Metadata Summary Over Limit

- The `pyproject.toml` `description` (561 chars) exceeded PyPI's 512-character summary limit, so every upload since v1.0.0 was rejected with `400 'summary' field must be 512 characters or less`. Shortened to a compliant one-line summary; the full feature description lives in the README (the long description). The Publish to PyPI workflow should now succeed end-to-end.

---

## [1.0.2] — 2026-08-11

### 🔧 Hotfix: Platform-Independent Content Hashes

- Content hashes in `skills-manifest.json` are now computed over **line-ending-normalized** bytes (CRLF ≡ LF), so `mmo check`, `mmo doctor`, and the `validate.yml` CI gate produce identical results on Windows and Linux checkouts. The `v1.0.1` tag shipped hashes derived from Windows CRLF working-tree bytes, which made the manifest-freshness check fail on Linux CI; this release corrects that before any distribution.

---

## [1.0.1] — 2026-08-11

### 🔧 Routing & Validation Hardening

- **Single source of truth:** Added `scripts/build-manifest.py`, which generates `.agent/shared/skills-manifest.json` — a machine-readable inventory of all 53 skills (name, category, version, triggers, description, SHA-256 content hash, and 12-section gold-standard compliance). The validator, renderer, installer, and docs all consume it; counts and membership can no longer drift.
- **Machine-checkable routing:** Added `.agent/shared/routing.json` — the curated routing matrix (54 routes, 11 chains) as data. `scripts/render-skills.py` renders the ASCII matrix and `/mega-mind skills` listing into `mega-mind/SKILL.md` inside `<!-- GENERATED -->` fences; any hand-edit or drift fails CI.
- **Manifest-driven validator:** Rewrote `scripts/validate-skill-system.py`. The old validator demanded headings skills don't have (51/53 false failures); the new one checks manifest freshness (hash equality), frontmatter rules, 12/12 gold-standard sections (with the "Instructions / Workflow" tolerance), routing coverage + target validity, chain integrity, trigger collisions, and version attestation (pyproject.toml == `__init__.py`).
- **Hash-verified sync:** `scripts/sync-assets.py` now regenerates the manifest and rendered docs *before* copying, then verifies `.agent/` and `src/mega_mind/assets/` byte-for-byte (content hashes, not counts). `--check` mode added.
- **`mmo doctor` + `mmo check`:** The CLI now diagnoses the environment (`context-mode` presence) and verifies any installed tree against the manifest's content hashes; `mmo check` is the repository gate (manifest → rendered docs → validator → sync → sandboxed install of all 6 platform layouts).
- **Verified installs:** `installer.py` copies full skill directories (supporting files no longer dropped), verifies every copied file byte-for-byte, and structurally checks agent personas (frontmatter injection). A corrupt install fails at the dock, not at runtime.
- **Tests + CI:** Added `tests/` (12 tests: manifest, renderer, installer layouts/verification, validator) and `.github/workflows/validate.yml` (ubuntu + windows: manifest → render → validate → sync → `mmo check` → pytest).
- **Version & spec alignment:** pyproject.toml 1.0.0 → 1.0.1 with `__init__.py` deriving from package metadata (fallback kept in sync); Gold Standard spec references unified to **v2.0** everywhere; **skill frontmatter versions corrected to 2.0.0** (they were upgraded to Gold Standard v2.0 in 1.0.0 but the frontmatter was never bumped) — a new validator check (`skill_versions`) now enforces frontmatter == latest changelog row; category counts corrected to frontmatter ground truth (12 core-workflow / 29 domain-expert / 8 meta-learning / 4 token-optimization) across README, USAGE, AGENTS.md, docs-site, and the mega-mind skill; stale routing names fixed (`perf-profiler`, `tdd`, `docker`, `k8s`); README documents the three version dimensions (package 1.0.1 / spec 2.0 / skills 2.0.0).
- **Docs generated where possible:** README's skill catalog, docs-site `reference.md` skill/chains tables, and `index.md` category table are generated regions — updating a skill's frontmatter updates every table via `render-skills.py`.

---

## [1.0.0] — 2026-07-09

### 🏆 Gold Standard v1.0 — All 53 Skills Upgraded

Every skill in the Mega-Mind system has been upgraded to the **Gold Standard SKILL.md v1.0** specification — 12 required sections covering identity, principles, blocking violations, verification, performance/cost, examples, anti-patterns, references, and changelog. This is the largest quality upgrade in the project's history.

#### ✨ Gold Standard Template

- Created `.agent/shared/GOLD-STANDARD-SKILL.md` — the universal 12-section template with scoring rubric (8.5/10 minimum)
- All 53 skills now have: `version: "2.0.0"`, `category`, `dependencies`, Blocking Violations table, Verification with commands + quality gates, Performance & Cost, structured Examples, Anti-Patterns table, References, and Changelog

#### 🔧 Critical Bug Fixes

- **RTK skill**: Replaced Redux anti-patterns (copy-paste error — "createSlice", "Redux state", "useSelector") with correct RTK-CLI anti-patterns (destructive operations, compact output, interactive commands, error pattern filtering)
- **Broken syntax**: Fixed `rtk bun test (or npm test)` pattern across all skills — replaced with proper shell-compatible alternatives

#### 🏗️ Skill Upgrades (53/53)

- **mega-mind orchestrator**: Upgraded to 671 lines — added Blocking Violations (7 entries), Performance & Cost (model selection table), References, Changelog, autonomous development chain, workflow chain selection guide
- **9 core workflow skills**: All upgraded with Core Principles enforcement, structured workflow steps (Goal/Output/Tools/Gate), quality gates, and expanded examples
- **9 architecture + dev skills**: ADR templates added to architecture skills, before/after code examples enhanced, all sections added
- **8 testing + devops skills**: Framework-specific verification commands, hypothesis-driven debugging loop formalized, IaC patterns with dry-run validation
- **26 domain + meta skills**: Security-reviewer enhanced with OWASP Top 10 (2025), CWE mappings, STRIDE threat modeling, supply chain security checklist

#### 📊 Quality Metrics

- **19,531 total lines** across all 53 skills (avg 369/skill)
- **12/12 sections** in all 53 skills (100% compliance)
- **0 skills** below 12 gold standard sections
- **Line distribution**: 4 under 200, 13 at 200-300, 28 at 300-500, 8 above 500

#### 📖 Documentation

- Updated `AGENTS.md` with v1.0 branding, gold standard reference, and quality section
- Updated `README.md` and `USAGE.md` with v1.0 information
- Updated `pyproject.toml` to version 2.0.0

---

## [0.8.0] — 2026-05-23

### 🏗️ Full Lifecycle Coverage

- **5 new agent personas**: `incident-commander` (production incidents), `release-manager` (versioning/rollouts), `accessibility-auditor` (WCAG compliance), `adversarial-tester` (chaos/fuzz testing), `data-privacy-officer` (GDPR/CCPA/SOC2)
- **2 new workflows**: `incident-response` (full incident lifecycle), `release` (version→changelog→rollout→monitor)
- **5 new workflow chains**: Incident Response, Release, Accessibility Audit, Adversarial Test, Compliance Review — all registered in the mega-mind routing matrix
- Agent personas expanded from 6 → 11, workflows from 7 → 9

### 🔧 Structural Fixes (14 items)

| #   | Issue                             | Resolution                                                             |
| --- | --------------------------------- | ---------------------------------------------------------------------- |
| 1   | `task.md` single-point-of-failure | Backup script + stub + workflow reference                              |
| 2   | Routing matrix drift              | Validator enforces coverage; all 53 skills + 11 agents covered         |
| 3   | Skill count inconsistency         | Reconciled to 53 across AGENTS.md, disk, routing matrix                |
| 4   | Cross-skill vocabulary drift      | 18 headings normalized; verification phases unified                    |
| 5   | Z-Pattern rigidity                | 7 decomposition patterns added (API-First, ML, IaC, etc.)              |
| 6   | Grep-fragile checklists           | 115 patterns fixed across 34 skills (`-E` flag, POSIX-compliant)       |
| 7   | Agent/skill boundary blurred      | Routing note + code-reviewer/qa-engineer added to matrix               |
| 8   | No formal handoff interface       | Handoff block template + 3 key skills updated                          |
| 9   | Instinct decay mechanism          | `last_validated`/`review_by` fields + decay table + conflict detection |
| 10  | `search-first` after routing      | Moved to step 2 in Request Analysis                                    |
| 11  | RTK hard dependency               | Fallback protocol with detection + bare commands                       |
| 12  | No skill regression tests         | Validator script + chain integrity eval                                |
| 13  | Flat verification depth           | Tiered verification (Tier 1 Surface / Tier 2 Standard / Tier 3 Deep)   |
| 14  | Claude-specific idioms            | Runtime-agnostic terms + compatibility section in multi-execute        |

### 🌐 Universal Compatibility

- Unified `compatibility:` frontmatter across all 53 skills, 11 agents, and 9 workflows to:
  `Any AI coding agent (Antigravity, Claude Code, Copilot, Cursor, OpenCode, Codex, pi, and all tools supporting the Agent Skills open standard)`
- Updated AGENTS.md, README.md, USAGE.md, and pyproject.toml descriptions to reflect universal compatibility

### 📦 Distribution

- Synced all `.agent/` changes to `src/mega_mind/assets/` for correct package distribution
- Created `scripts/validate-skill-system.py` — automated validator (skill count, routing, headings, required sections, grep portability)
- Created `scripts/backup-task-state.sh` — timestamped task.md backups
- Created `scripts/sync-assets.py` — one-command sync from `.agent/` to `src/mega_mind/assets/`
- Fixed Unicode encoding error in CLI (`✅`/`❌` → `[OK]`/`[ERROR]`) for Windows console compatibility

## [0.7.0] — 2026-04-30

### 🔧 Orchestration Fixes

- Fixed 23 stale skill references across the entire skill system (`systematic-debugging` → `debugging`, `verification-before-completion` → `verification-loop`, `bug-hunter` → `debugging`, `api-designer` → `backend-architect`, `using-mega-mind` → `mega-mind`)
- Reconciled skill counts in AGENTS.md — now correctly shows 9 Core + 30 Domain Expert + 12 Meta + 2 Token = 53
- Fixed phase count inconsistency in execute-plan and high-complexity-dev workflows (6 → 10 phases matching verification-loop)
- Added missing `autoresearch-loop` to Meta & Learning skills list
- Added missing `regex-vs-llm-structured-text` to Domain Expert skills
- Recategorized `planner` and `architect` as agent personas (not skills) in AGENTS.md routing matrix
- Completed ship workflow chain with `continuous-learning-v2`

### 🧩 New Platform: pi-coding-agent

- Added `--pi` flag to CLI and installer
- Installs to `.pi/skills/`, `.pi/prompts/`, `.pi/agents/`, and `.agents/skills/` (cross-tool Agent Skills standard)
- Full documentation in README.md and USAGE.md with platform-specific notes

### 📦 Distribution

- Synced all `.agent/` fixes to `src/mega_mind/assets/` for correct package distribution
- Updated README.md: fixed skill counts, shared/ directory listing, removed phantom tests/ dir
- Updated USAGE.md: Step 5 is now general usage guide for all platforms with command reference table

## [0.6.0] — 2026-04-17

### 🔄 Skill Library Consolidation

- Consolidated and enhanced the agent skill library — merged overlapping skills, removed stale ones
- Enhanced agent definitions with structured frameworks and protocols
- Synchronized workflow references with consolidated skill library
- Updated skill listings post-consolidation across all documentation

### 📚 New Shared Operational Guides

- Added `DE-SLOPPIFY.md` — code quality cleanup checklist
- Added `RTK_GUIDE.md` — Rust Token Killer usage guide (60-90% token savings)
- Added `VERIFICATION-GATE.md` — structured 6-phase verification checkpoint

### 📖 Documentation

- Updated skill documentation and usage guide post-consolidation
- Added `.agent/evals` to `.gitignore` for evaluation artifacts

## [0.5.0] — 2026-04-05

### 🏷️ Rebrand to `mmo`

- CLI entry point renamed to `mmo` (was `mega-mind-orchestrator`)
- PyPI package name: `mmo`
- Both `mmo` and `mega-mind-orchestrator` console scripts registered

### 🌐 Platform Support

- Expanded platform flags for targeted installation
- Full Claude Code, GitHub Copilot, OpenCode, and Codex compatibility

## [0.4.0] — 2026-04-03

### 🪝 Context-Mode Hook Integration

- Implemented `context-mode` hook system for all supported environments
- Hooks for PreToolUse, PostToolUse, PreCompact, and SessionStart events
- Added `.agent/hooks/hooks.json` generation

### 🛡️ Behavior Guardrails

- Added session rules: no proactive commits, mandatory task tracking, search-first, de-sloppify, security by design
- Added autoresearch rules: continuous-learning-v2 loop, self-eval before done
- Enforced quality gates before any task marked complete

## [0.3.2] — 2026-03-28

### 🔧 Fixes

- Fixed installation commands to use `mega-mind-orchestrator` console script entry point

## [0.3.1] — 2026-03-27

### 🔧 Fixes

- Updated GitHub Actions workflow versions

## [0.3.0] — 2026-03-27

### 🚀 Platform Installer

- Added `--claude` flag for Claude Code-compatible installation
- Added `--copilot` flag for GitHub Copilot-compatible installation
- Skills copied to platform-specific directories with proper file naming

### 🧠 Mega-Mind Orchestration

- Added structured workflow system via `AGENTS.md` with mega-mind orchestrator
- Request routing matrix, skill chains, workflow definitions
- Task tracking via `docs/plans/task.md`

### 🏷️ Metadata

- Added `compatibility` frontmatter field to all skills for AI coding assistant targeting
- Added `--from` option to uv tool install

## [0.2.0] — 2026-03-25

### 🤖 GitHub Copilot Support

- Added GitHub Copilot-compatible file structure to the installer
- Targeted brainstorming gate for structured exploration

## [0.1.1] — 2026-03-24

### 🔧 Fixes

- Added `--version` option to CLI with proper package name

## [0.1.0] — 2026-03-24

### 🎉 Initial Release

- Mega-Mind CLI tool for skill system installation
- 53+ specialized AI coding assistant skills across 4 categories
- `mmo init` CLI command for project initialization
- PyPI package published as `mega-mind-orchestrator`
- CI/CD pipeline for automated PyPI publishing
- RTK token optimization integration
