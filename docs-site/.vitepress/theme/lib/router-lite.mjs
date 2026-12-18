/**
 * Browser-safe port of src/mega_mind/router.py::route().
 *
 * Keeps the same precedence and wording as the Python router so the website's
 * "Try the router" card shows the decision `mmo route` would produce, computed
 * entirely in the browser (no model call, no network beyond the static JSON).
 *
 * This file is plain ESM with no Vue/DOM/VitePress imports so it can also be
 * imported from Node for differential tests against the Python original.
 * Whenever src/mega_mind/router.py changes its constants or precedence, mirror
 * the change here and re-run the differential check.
 */

// --- documented precedence data (mirrors src/mega_mind/router.py) -------------

export const GENERIC_TEST_TARGET = 'test-driven-development'

export const NAMED_TEST_TYPES = [
  ['test-genius', ['unit tests', 'unit test', 'integration tests', 'integration test']],
  ['e2e-test-specialist', ['e2e tests', 'e2e test', 'end to end tests', 'end to end test']],
  ['eval-harness', ['capability eval', 'capability evals']],
]

export const DEBUGGING = 'debugging'

export const FAILURE_SIGNALS = [
  'crashloop',
  'crashlooping',
  'crash looping',
  'crash',
  'crashes',
  'crashing',
  'fails',
  'failing',
  'failing behaviour',
  'failed',
  'failure',
  'error',
  'errors',
  'exception',
  'traceback',
  'broken',
  'not working',
  'regression',
  'logged out',
  'getting logged out',
  'signed out',
  'keeps dropping',
  'not loading',
  'hangs',
  'freezes',
  'timed out',
  'timing out',
  'timeout',
  '500',
  'flaky',
  'segfault',
  'panic',
]

export const KNOWN_ROOT_CAUSE = ['because', 'root cause is', 'caused by', 'due to', 'the cause is']

export const PERSONA_INVOCATION =
  /\b(?:act as|acting as|you are|be the|switch to|as the|use the)\s+(?:an?\s+|the\s+)?([a-z0-9 -]{3,40})/

export const AMBIGUOUS_TRIGGER_STOPWORDS = new Set([
  'workflow',
  'workflows',
  'verify',
  'testing',
  'tests',
  'test',
  'feature',
  'production',
  'code',
  'plan',
  'review',
])

export const PERFORMANCE_TARGET = 'performance-profiler'

export const PERFORMANCE_HINTS = [
  'faster',
  'slow',
  'slower',
  'sluggish',
  'laggy',
  'lag',
  'takes too long',
  'takes forever',
  'latency',
  'performance',
]

export const FEATURE_VERBS = ['add', 'build', 'implement', 'create', 'introduce', 'ship', 'support']

export const FEATURE_NOUNS = [
  'authentication',
  'oauth',
  'login',
  'signup',
  'sign up',
  'sso',
  'export',
  'dashboard',
  'endpoint',
  'integration',
  'feature',
  'page',
  'form',
  'api',
  'search',
  'notification',
  'billing',
  'checkout',
]

export const CHAIN_SIGNALS = [
  ['Incident Response', ['outage', 'sev1', 'sev2', 'sev3', 'sev4', 'incident', 'postmortem', 'post-mortem']],
  ['Accessibility Audit', ['wcag', 'accessibility', 'screen reader', 'a11y', 'contrast']],
  ['Adversarial Test', ['chaos', 'fuzz', 'fuzzing', 'resilience', 'adversarial']],
  ['Release', ['release', 'version bump', 'changelog', 'rollout', 'publish']],
  ['Bug Fix', ['bug', 'defect', 'regression', 'broken', 'failing']],
  ['Autoresearch / Self-Improvement', ['autoresearch', 'self-improvement', 'improve skills']],
  [
    'Skill Evolution',
    [
      'skill evolution',
      'existing skill',
      'existing skills',
      'evolve a skill',
      'evolve skills',
      'improve a skill',
      'update a skill',
      'skill updates',
      'skill maintenance',
    ],
  ],
  ['Autonomous Development', ['autonomous', 'without intervention', 'unattended']],
  ['New Project', ['greenfield', 'new project', 'from scratch', 'boilerplate']],
  [
    'High-Complexity Multi-Agent',
    [
      'multi-faceted',
      'multi faceted',
      'high-complexity',
      'high complexity',
      'multi-perspective',
      'multi perspective',
      'multiple subsystems',
      'multi-subsystem',
      'multi subsystem',
    ],
  ],
  [
    'Feature Development (Z-Pattern)',
    ['feature', 'implement', 'build', 'add support', 'end-to-end', 'end to end'],
  ],
]

// --- helpers ------------------------------------------------------------------

export function normalize(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function hasPhrase(haystack, needle) {
  return ` ${haystack} `.includes(` ${needle} `)
}

function escapeRegExp(word) {
  return word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function compareStrings(a, b) {
  return a < b ? -1 : a > b ? 1 : 0
}

const FEATURE_VERB_NORMS = FEATURE_VERBS.map(normalize)
const FEATURE_NOUN_NORMS = FEATURE_NOUNS.map(normalize)

// --- data preparation ---------------------------------------------------------

/**
 * Turn the build-time routing-demo.json snapshot into the lookup structures the
 * router needs. Mirrors router.load_routing().
 */
export function prepareRoutingData(raw) {
  const skills = new Set(raw.skills.map((entry) => entry.name))
  const agents = new Set(raw.agents)

  const phrases = []
  for (const routeDef of raw.routes) {
    for (const phrase of routeDef.phrases ?? []) {
      const norm = normalize(phrase)
      if (norm) {
        phrases.push({
          phrase: norm,
          target: routeDef.skill,
          kind: routeDef.kind ?? 'skill',
        })
      }
    }
  }

  const personas = raw.agents
    .slice()
    .sort(compareStrings)
    .map((agent) => ({
      name: normalize(agent.replaceAll('-', ' ')),
      agent,
    }))

  // Trigger fallback: only triggers that unambiguously own one skill.
  const owners = new Map()
  for (const entry of raw.skills) {
    for (const trigger of entry.triggers ?? []) {
      const norm = normalize(trigger)
      if (!norm || norm.startsWith(' ') || trigger.includes('/')) continue
      if (AMBIGUOUS_TRIGGER_STOPWORDS.has(norm) || norm.length < 6) continue
      let set = owners.get(norm)
      if (!set) {
        set = new Set()
        owners.set(norm, set)
      }
      set.add(entry.name)
    }
  }
  const triggers = [...owners.entries()]
    .filter(([, set]) => set.size === 1)
    .sort(([a], [b]) => compareStrings(a, b))
    .map(([phrase, set]) => ({ phrase, skill: [...set][0] }))

  const chains = raw.chains.map((chain) => ({
    name: chain.name,
    steps: chain.steps ?? [],
  }))

  return { phrases, personas, triggers, chains, skills, agents }
}

// --- chain suggestion & signals ----------------------------------------------

export function suggestChain(text, data, failure = false) {
  const norm = normalize(text)
  for (const [name, signals] of CHAIN_SIGNALS) {
    if (failure && name === 'Release') continue
    if (signals.some((signal) => hasPhrase(norm, normalize(signal)))) {
      if (data.chains.some((chain) => chain.name === name)) return name
    }
  }
  return null
}

function failureSignal(norm) {
  return FAILURE_SIGNALS.some((signal) => hasPhrase(norm, normalize(signal)))
}

function knownRootCause(norm) {
  return KNOWN_ROOT_CAUSE.some((signal) => hasPhrase(norm, normalize(signal)))
}

function bestPhraseMatch(norm, data) {
  const candidates = []

  for (const { phrase, target, kind } of data.phrases) {
    if (hasPhrase(norm, phrase)) {
      // longest phrase wins; curated routing outranks persona names
      candidates.push({ len: phrase.length, rank: 0, sub: 0, matched: phrase, target, kind, layer: 'routing' })
    }
  }

  for (const { name, agent } of data.personas) {
    if (hasPhrase(norm, name)) {
      candidates.push({ len: name.length, rank: 1, sub: 0, matched: name, target: agent, kind: 'agent', layer: 'persona' })
    }
  }

  if (candidates.length === 0) {
    // Ordered word-subsequence fallback: "fix this bug" contains "fix bug".
    const tokens = norm.split(' ')
    for (const { phrase, target, kind } of data.phrases) {
      const parts = phrase.split(' ')
      if (parts.length < 2) continue
      let pos = 0
      for (const token of tokens) {
        if (pos < parts.length && token === parts[pos]) pos += 1
      }
      if (pos === parts.length && parts.length >= 2 && tokens.length <= parts.length + 5) {
        candidates.push({ len: phrase.length, rank: 2, sub: 1, matched: phrase, target, kind, layer: 'routing' })
      }
    }
  }

  for (const { phrase, skill } of data.triggers) {
    if (hasPhrase(norm, phrase)) {
      candidates.push({ len: phrase.length, rank: 2, sub: 2, matched: phrase, target: skill, kind: 'skill', layer: 'trigger' })
    }
  }

  if (candidates.length === 0) return null

  candidates.sort(
    (a, b) =>
      b.len - a.len ||
      a.rank - b.rank ||
      a.sub - b.sub ||
      compareStrings(a.target, b.target),
  )
  const top = candidates[0]
  return { target: top.target, kind: top.kind, matched: top.matched, layer: top.layer }
}

function namedTestType(text) {
  const lowered = text.toLowerCase()
  for (const [target, phrases] of NAMED_TEST_TYPES) {
    for (const phrase of phrases) {
      const words = normalize(phrase).split(' ')
      if (words.length === 0) continue
      const pattern = new RegExp(`\\b${words.map(escapeRegExp).join('[\\s-]+')}\\b`)
      if (pattern.test(lowered)) return { target, phrase }
    }
  }
  return null
}

function performanceHint(norm) {
  for (const phrase of PERFORMANCE_HINTS) {
    if (hasPhrase(norm, normalize(phrase))) return phrase
  }
  return null
}

function featureRequest(norm) {
  const hasVerb = FEATURE_VERB_NORMS.some((verb) => hasPhrase(norm, verb))
  const hasNoun = FEATURE_NOUN_NORMS.some((noun) => hasPhrase(norm, noun))
  return hasVerb && hasNoun
}

// --- decision & route ---------------------------------------------------------

function decision(fields) {
  return {
    target: fields.target,
    kind: fields.kind,
    layer: fields.layer,
    matched: fields.matched,
    chain: fields.chain ?? null,
    deferred_to: fields.deferred_to ?? [],
    reason: fields.reason ?? '',
  }
}

/**
 * Resolve one request. Returns null when nothing matches.
 * Mirrors src/mega_mind/router.py::route().
 */
export function route(text, data) {
  const norm = normalize(text)
  if (!norm) return null

  const failure = failureSignal(norm)
  const unknownCause = failure && !knownRootCause(norm)
  const chain = suggestChain(text, data, unknownCause)

  // 1. Explicit persona invocation: "act as the tech lead".
  const invocation = PERSONA_INVOCATION.exec(norm)
  if (invocation) {
    const spoken = invocation[1].trim()
    for (const { name, agent } of data.personas) {
      if (spoken === name || spoken.startsWith(`${name} `)) {
        return decision({
          target: agent,
          kind: 'agent',
          layer: 'persona',
          matched: spoken,
          chain,
          reason: 'explicit persona invocation selects the agent, not the skill',
        })
      }
    }
  }

  const match = bestPhraseMatch(norm, data)

  if (match === null) {
    // 6. No phrase: a failure with no known cause still has an owner.
    if (failure) {
      const matchedNote = unknownCause
        ? 'failure signal with no known root cause'
        : 'failure signal with a reported root cause'
      return decision({
        target: DEBUGGING,
        kind: 'skill',
        layer: 'failure-fallback',
        matched: matchedNote,
        chain: chain || 'Bug Fix',
        reason: unknownCause
          ? 'no routing phrase matched; a failing behaviour with an unknown root cause routes to debugging first'
          : 'no routing phrase matched; a reported failure routes to debugging',
      })
    }

    // 6a. Named test type: singular/alternative wording ("write a unit test",
    // "e2e test the checkout") does not hit the curated generic "write tests"
    // phrase, but still names a test specialist.
    const named = namedTestType(text)
    if (named) {
      return decision({
        target: named.target,
        kind: 'skill',
        layer: 'test-type',
        matched: named.phrase,
        chain,
        reason: `named test type '${named.phrase}' selects its specialist even without the generic phrase`,
      })
    }

    // 6b. Ambiguous speed complaint: identify the bottleneck before choosing a
    // specialist (orchestrator Example 3).
    const perf = performanceHint(norm)
    if (perf) {
      return decision({
        target: PERFORMANCE_TARGET,
        kind: 'skill',
        layer: 'hint',
        matched: perf,
        chain,
        reason: `performance complaint ('${perf}') is ambiguous about the bottleneck; profile first, then route to the owning specialist`,
      })
    }

    // 6c. Whole-chain requests ("build this feature end-to-end") name no
    // single skill. They start at the first step of the suggested chain.
    if (chain) {
      const entry = data.chains.find((candidate) => candidate.name === chain)
      const steps = entry ? entry.steps : []
      if (steps.length > 0) {
        const start = steps[0]
        return decision({
          target: start,
          kind: data.agents.has(start) ? 'agent' : 'skill',
          layer: 'chain',
          matched: chain,
          chain,
          reason: `no single-skill phrase matched; '${chain}' chain selected, starting at '${start}'`,
        })
      }
    }

    // 6d. A build/add verb paired with a feature noun is a feature request even
    // when no curated phrase covers the wording (orchestrator Example 1).
    if (featureRequest(norm)) {
      const entry = data.chains.find((candidate) => candidate.name === 'Feature Development (Z-Pattern)')
      const steps = entry ? entry.steps : []
      if (steps.length > 0) {
        return decision({
          target: steps[0],
          kind: data.agents.has(steps[0]) ? 'agent' : 'skill',
          layer: 'chain',
          matched: 'feature request',
          chain: 'Feature Development (Z-Pattern)',
          reason: 'build/add verb applied to a feature noun: run the Feature Development chain, starting at search-first',
        })
      }
    }
    return null
  }

  const { target, kind, matched, layer } = match

  // 2. Named test type beats the generic "write tests" phrase.
  if (target === GENERIC_TEST_TARGET) {
    const named = namedTestType(text)
    if (named) {
      return decision({
        target: named.target,
        kind: 'skill',
        layer: 'test-type',
        matched: named.phrase,
        chain,
        reason: `a named test type overrides the generic phrase '${matched}' (mega-mind 2.1.2 precedence)`,
      })
    }
  }

  // 3. Failure-first: a platform/domain skill must not absorb an undiagnosed failure.
  if (unknownCause && kind === 'skill' && target !== DEBUGGING && data.skills.has(target)) {
    return decision({
      target: DEBUGGING,
      kind: 'skill',
      layer: 'failure-fallback',
      matched,
      chain: chain || 'Bug Fix',
      deferred_to: [target],
      reason: `failing behaviour with an unknown root cause: debugging runs first, then hands off to ${target}`,
    })
  }

  return decision({
    target,
    kind,
    layer,
    matched,
    chain,
    reason: `matched ${layer} phrase '${matched}'`,
  })
}
