<script setup>
import { onBeforeUnmount, ref } from 'vue'

const INSTALL_CMD = 'uvx mmo init'
const copied = ref(false)
let resetTimer

async function copyInstall() {
  let ok = false
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(INSTALL_CMD)
      ok = true
    }
  } catch {
    ok = false
  }
  if (!ok) {
    try {
      const ta = document.createElement('textarea')
      ta.value = INSTALL_CMD
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      ok = document.execCommand('copy')
      document.body.removeChild(ta)
    } catch {
      ok = false
    }
  }
  if (!ok) return
  copied.value = true
  clearTimeout(resetTimer)
  resetTimer = setTimeout(() => {
    copied.value = false
  }, 1800)
}

onBeforeUnmount(() => clearTimeout(resetTimer))
</script>

<template>
  <section class="mm-hero" aria-labelledby="mm-hero-title">
    <div class="mm-hero__grid" aria-hidden="true"></div>
    <div class="mm-container mm-hero__inner">
      <div class="mm-hero__copy">
        <p class="mm-eyebrow">
          <span class="mm-dot" aria-hidden="true"></span>
          v1.2.0 · Gold Standard SKILL.md v2.0
        </p>
        <h1 id="mm-hero-title" class="mm-hero__title">
          Give your coding agent a <em>mega-mind</em>.
        </h1>
        <p class="mm-hero__lede">
          53 Gold Standard skills, 11 expert personas and 9 executable workflows — installed into
          Claude Code, Codex, Cursor, Copilot, OpenCode, Antigravity or pi in one command. A
          deterministic router turns any request into the right first step.
          <strong>No model call.</strong>
        </p>
        <div class="mm-hero__actions">
          <a class="mm-btn mm-btn--primary" href="./installation.html">
            Get started
            <i class="ph-bold ph-arrow-right" aria-hidden="true"></i>
          </a>
          <a class="mm-btn mm-btn--ghost" href="./reference.html">Explore the 53 skills</a>
        </div>
        <div class="mm-install">
          <span class="mm-install__prompt" aria-hidden="true">$</span>
          <code class="mm-install__cmd">uvx mmo init</code>
          <button
            type="button"
            class="mm-install__copy"
            :aria-label="copied ? 'Copied install command' : 'Copy install command'"
            @click="copyInstall"
          >
            <i :class="copied ? 'ph-bold ph-check' : 'ph ph-copy'" aria-hidden="true"></i>
            <span>{{ copied ? 'Copied' : 'Copy' }}</span>
          </button>
        </div>
        <p class="mm-hero__meta">pipx install mmo · uv tool install mmo · pip install mmo</p>
      </div>

      <div class="mm-hero__artifact" aria-label="Example terminal session using mmo route">
        <div class="mm-term">
          <div class="mm-term__bar">
            <span class="mm-term__dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="mm-term__title">mmo route — terminal</span>
            <span class="mm-term__badge">no model call</span>
          </div>
          <pre class="mm-term__body"><code><span class="t-prompt">$</span> <span class="t-cmd">mmo route</span> <span class="t-str">"deploy to k8s and it keeps crashing"</span>

<span class="t-arrow">-&gt;</span> <span class="t-target">debugging</span><span class="t-kind">skill</span>
<span class="t-key">layer</span><span class="t-val">failure-fallback</span>
<span class="t-key">matched</span><span class="t-val">"deploy to k8s"</span>
<span class="t-key">chain</span><span class="t-val">Bug Fix</span>
<span class="t-key">next</span><span class="t-val">k8s-orchestrator</span> <span class="t-dim">after diagnosis</span>
<span class="t-key">reason</span><span class="t-dim">unknown root cause → debugging first</span></code></pre>
          <div class="mm-term__foot">
            <span>53 skills</span><span>·</span><span>11 personas</span><span>·</span><span>9 workflows</span><span>·</span><span>11 chains</span>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>
