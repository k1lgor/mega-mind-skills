<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { prepareRoutingData, route } from '../lib/router-lite.mjs'

const EXAMPLES = [
  'I need to add authentication with OAuth',
  'write a unit test',
  'deploy to k8s and it keeps crashing',
  'the release is crashing, no idea why',
  'review my code',
  'hello there friend',
]

const INITIAL = 'deploy to k8s and it keeps crashing'

// Shown only if the static JSON cannot be fetched (e.g. offline preview) so the
// card still explains what the router does instead of breaking the page.
const FALLBACK_RESULT = {
  target: 'debugging',
  kind: 'skill',
  layer: 'failure-fallback',
  matched: 'failure signal with no known root cause',
  chain: 'Bug Fix',
  deferred_to: ['k8s-orchestrator'],
  reason:
    'no routing phrase matched; a failing behaviour with an unknown root cause routes to debugging first',
}

const query = ref(INITIAL)
const activeQuery = ref(INITIAL)
const loadState = ref('loading') // 'loading' | 'ready' | 'error'
const routingData = ref(null)
let timer = null

function commit(value) {
  activeQuery.value = value.trim()
}

watch(query, (value) => {
  if (timer) clearTimeout(timer)
  timer = setTimeout(() => commit(value), 160)
})

function submit() {
  if (timer) clearTimeout(timer)
  commit(query.value)
}

function pickExample(example) {
  if (timer) clearTimeout(timer)
  query.value = example
  commit(example)
}

onMounted(async () => {
  try {
    const url = `${import.meta.env.BASE_URL || '/'}routing-demo.json`
    const response = await fetch(url)
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const payload = await response.json()
    routingData.value = prepareRoutingData(payload)
    loadState.value = 'ready'
  } catch (error) {
    loadState.value = 'error'
  }
})

onBeforeUnmount(() => {
  if (timer) clearTimeout(timer)
})

const usingFallback = computed(
  () => loadState.value === 'error' && activeQuery.value === INITIAL,
)

const state = computed(() => {
  if (loadState.value === 'loading') return 'loading'
  if (loadState.value === 'error') {
    return activeQuery.value === INITIAL ? 'routed' : 'unavailable'
  }
  if (!activeQuery.value) return 'idle'
  return route(activeQuery.value, routingData.value) ? 'routed' : 'unrouted'
})

const result = computed(() => {
  if (state.value !== 'routed') return null
  if (usingFallback.value) return FALLBACK_RESULT
  return route(activeQuery.value, routingData.value)
})
</script>

<template>
  <section class="mm-route" aria-label="Try the Mega-Mind deterministic router">
    <div class="mm-route__bar">
      <span class="mm-route__dots" aria-hidden="true">
        <span></span><span></span><span></span>
      </span>
      <span class="mm-route__title">
        <i class="ph-bold ph-terminal-window" aria-hidden="true"></i>
        <span>mmo route</span>
      </span>
      <span class="mm-route__badge">runs in your browser &middot; no model call</span>
    </div>

    <form class="mm-route__form" @submit.prevent="submit">
      <label class="mm-sr" for="mm-route-input">Request to route</label>
      <div class="mm-route__field">
        <span class="mm-route__prompt" aria-hidden="true">$</span>
        <input
          id="mm-route-input"
          v-model="query"
          class="mm-route__input"
          type="text"
          name="request"
          placeholder="deploy to k8s and it keeps crashing"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
        />
      </div>
      <button class="mm-route__go" type="submit" aria-label="Route this request">
        <i class="ph-bold ph-arrow-right" aria-hidden="true"></i>
      </button>
    </form>

    <div class="mm-route__chips" role="group" aria-label="Example requests">
      <span class="mm-route__chips-label">Try</span>
      <button
        v-for="example in EXAMPLES"
        :key="example"
        type="button"
        class="mm-route__chip"
        :class="{ 'is-active': activeQuery === example }"
        @click="pickExample(example)"
      >
        {{ example }}
      </button>
    </div>

    <div class="mm-route__out" role="status" aria-live="polite" :data-state="state">
      <p v-if="state === 'loading'" class="mm-route__loading">Loading routing tables&hellip;</p>

      <p v-else-if="state === 'idle'" class="mm-route__reason">
        Type a request above &mdash; for example &ldquo;deploy to k8s and it keeps crashing&rdquo;.
      </p>

      <template v-else-if="state === 'unavailable'">
        <div class="mm-out__head">
          <span class="mm-out__arrow mm-out__arrow--muted" aria-hidden="true">&rarr;</span>
          <span class="mm-out__target mm-out__target--unrouted">DATA UNAVAILABLE</span>
        </div>
        <p class="mm-route__reason">
          Live routing tables didn&rsquo;t load. Run
          <code>mmo route &quot;{{ activeQuery }}&quot;</code> in a terminal for the real answer.
        </p>
      </template>

      <template v-else-if="state === 'unrouted'">
        <div class="mm-out__head">
          <span class="mm-out__arrow mm-out__arrow--muted" aria-hidden="true">&rarr;</span>
          <span class="mm-out__target mm-out__target--unrouted">[UNROUTED]</span>
        </div>
        <p class="mm-route__reason">
          No routing phrase matched &ldquo;{{ activeQuery }}&rdquo;.
        </p>
        <p class="mm-route__note">
          Name what you&rsquo;re building or what broke &mdash; or run
          <code>mmo route &quot;&hellip;&quot;</code> in a terminal.
        </p>
      </template>

      <template v-else-if="state === 'routed' && result">
        <div class="mm-out__head">
          <span class="mm-out__arrow" aria-hidden="true">&rarr;</span>
          <span class="mm-out__target">{{ result.target }}</span>
          <span class="mm-out__kind">{{ result.kind }}</span>
        </div>
        <dl class="mm-out__meta">
          <div class="mm-meta">
            <dt>layer</dt>
            <dd>{{ result.layer }}</dd>
          </div>
          <div class="mm-meta">
            <dt>matched</dt>
            <dd>{{ result.matched }}</dd>
          </div>
          <div class="mm-meta">
            <dt>chain</dt>
            <dd>{{ result.chain ?? '—' }}</dd>
          </div>
          <div v-if="result.deferred_to && result.deferred_to.length" class="mm-meta mm-meta--deferred">
            <dt>deferred to</dt>
            <dd>{{ result.deferred_to.join(', ') }}</dd>
          </div>
        </dl>
        <p class="mm-route__reason">{{ result.reason }}</p>
        <p v-if="usingFallback" class="mm-route__note">
          Live data didn&rsquo;t load &mdash; showing the built-in example. Run
          <code>mmo route</code> in a terminal for live results.
        </p>
      </template>
    </div>
  </section>
</template>

<style scoped>
.mm-sr {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.mm-route {
  --mm-bg: var(--vp-c-bg-soft, #12161b);
  --mm-bg-elev: var(--vp-c-bg, #0b0e11);
  --mm-bg-alt: var(--vp-c-bg-alt, #0e1216);
  --mm-border: var(--vp-c-border, #2a313a);
  --mm-text: var(--vp-c-text-1, #e9eef4);
  --mm-muted: var(--vp-c-text-2, #9aa6b2);
  --mm-faint: var(--vp-c-text-3, #6e7b88);
  --mm-accent: var(--vp-c-brand-1, #c8f94a);
  --mm-accent-soft: var(--vp-c-brand-soft, rgba(200, 249, 74, 0.14));
  --mm-mono: var(--vp-font-family-mono, 'Geist Mono', ui-monospace, SFMono-Regular, Menlo, monospace);

  position: relative;
  width: 100%;
  max-width: 760px;
  overflow: hidden;
  border: 1px solid var(--mm-border);
  border-radius: 16px;
  background: var(--mm-bg);
  color: var(--mm-text);
  font-family: var(--mm-mono);
  font-size: 13.5px;
  line-height: 1.55;
  box-shadow: 0 24px 64px -30px rgba(0, 0, 0, 0.6);
}

.mm-route__bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
  padding: 10px 14px;
  border-bottom: 1px solid var(--mm-border);
  background: var(--mm-bg-alt);
  font-size: 12px;
}

.mm-route__dots {
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.mm-route__dots span {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  border: 1px solid var(--mm-border);
  background: transparent;
}

.mm-route__dots span:first-child {
  border-color: var(--mm-accent);
  background: var(--mm-accent-soft);
}

.mm-route__title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--mm-text);
  font-weight: 600;
  letter-spacing: 0.01em;
}

.mm-route__title i {
  font-size: 14px;
  color: var(--mm-accent);
}

.mm-route__badge {
  margin-left: auto;
  color: var(--mm-faint);
  font-size: 10px;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  white-space: nowrap;
}

.mm-route__form {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 14px 14px 10px;
}

.mm-route__field {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 2px 8px 2px 12px;
  border: 1px solid var(--mm-border);
  border-radius: 10px;
  background: var(--mm-bg-elev);
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}

.mm-route__field:focus-within {
  border-color: var(--mm-accent);
  box-shadow: 0 0 0 3px var(--mm-accent-soft);
}

.mm-route__prompt {
  color: var(--mm-accent);
  font-weight: 700;
  user-select: none;
}

.mm-route__input {
  flex: 1;
  min-width: 0;
  padding: 8px 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--mm-text);
  font: inherit;
  font-size: 13.5px;
  caret-color: var(--mm-accent);
}

.mm-route__input::placeholder {
  color: var(--mm-faint);
  opacity: 1;
}

.mm-route__go {
  display: grid;
  flex: 0 0 auto;
  width: 38px;
  height: 38px;
  place-items: center;
  border: 1px solid var(--mm-border);
  border-radius: 10px;
  background: var(--mm-bg-elev);
  color: var(--mm-text);
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
}

.mm-route__go i {
  font-size: 16px;
}

.mm-route__go:hover {
  border-color: var(--mm-accent);
  background: var(--mm-accent-soft);
  color: var(--mm-accent);
}

.mm-route__go:focus-visible,
.mm-route__chip:focus-visible {
  outline: 2px solid var(--mm-accent);
  outline-offset: 2px;
}

.mm-route__chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  padding: 0 14px 12px;
}

.mm-route__chips-label {
  margin-right: 2px;
  color: var(--mm-faint);
  font-size: 10px;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.mm-route__chip {
  padding: 4px 10px;
  border: 1px solid var(--mm-border);
  border-radius: 999px;
  background: transparent;
  color: var(--mm-muted);
  font: inherit;
  font-size: 11.5px;
  line-height: 1.5;
  cursor: pointer;
  transition: border-color 0.15s ease, color 0.15s ease, background-color 0.15s ease;
}

.mm-route__chip:hover,
.mm-route__chip.is-active {
  border-color: var(--mm-accent);
  background: var(--mm-accent-soft);
  color: var(--mm-text);
}

.mm-route__out {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 172px;
  padding: 16px 16px 18px;
  border-top: 1px solid var(--mm-border);
  background: var(--mm-bg-elev);
}

.mm-route__loading {
  margin: 0;
  color: var(--mm-muted);
  animation: mm-route-pulse 1.2s ease-in-out infinite;
}

.mm-out__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 10px;
}

.mm-out__arrow {
  color: var(--mm-accent);
  font-size: 15px;
  font-weight: 700;
}

.mm-out__arrow--muted {
  color: var(--mm-faint);
}

.mm-out__target {
  color: var(--mm-text);
  font-size: clamp(18px, 2.6vw, 24px);
  font-weight: 700;
  line-height: 1.2;
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
}

.mm-out__target--unrouted {
  color: var(--mm-muted);
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.06em;
}

.mm-out__kind {
  padding: 2px 8px;
  border: 1px solid var(--mm-accent);
  border-radius: 999px;
  background: var(--mm-accent-soft);
  color: var(--mm-accent);
  font-size: 10px;
  line-height: 1.4;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  white-space: nowrap;
}

.mm-out__meta {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(170px, 100%), 1fr));
  gap: 8px 14px;
  margin: 0;
}

.mm-meta {
  min-width: 0;
  padding-left: 10px;
  border-left: 1px solid var(--mm-border);
}

.mm-meta dt {
  margin: 0 0 2px;
  color: var(--mm-faint);
  font-size: 10px;
  letter-spacing: 0.09em;
  text-transform: uppercase;
}

.mm-meta dd {
  margin: 0;
  color: var(--mm-text);
  font-size: 12.5px;
  overflow-wrap: anywhere;
}

.mm-meta--deferred dd {
  color: var(--mm-accent);
}

.mm-route__reason {
  margin: 0;
  color: var(--mm-muted);
  font-size: 12.5px;
  overflow-wrap: anywhere;
}

.mm-route__note {
  margin: 0;
  color: var(--mm-faint);
  font-size: 11.5px;
  overflow-wrap: anywhere;
}

.mm-route__note code,
.mm-route__reason code {
  padding: 1px 5px;
  border: 1px solid var(--mm-border);
  border-radius: 5px;
  background: var(--mm-bg-alt);
  color: var(--mm-text);
  font-family: inherit;
  font-size: 11.5px;
}

@keyframes mm-route-pulse {
  0%,
  100% {
    opacity: 0.45;
  }
  50% {
    opacity: 1;
  }
}

@media (max-width: 520px) {
  .mm-route__bar {
    padding: 9px 12px;
  }

  .mm-route__badge {
    flex-basis: 100%;
    margin-left: 0;
    white-space: normal;
  }

  .mm-route__form {
    padding: 12px 12px 8px;
  }

  .mm-route__chips {
    padding: 0 12px 10px;
  }

  .mm-route__out {
    padding: 14px 12px 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .mm-route__field,
  .mm-route__go,
  .mm-route__chip {
    transition: none;
  }

  .mm-route__loading {
    animation: none;
  }
}
</style>
