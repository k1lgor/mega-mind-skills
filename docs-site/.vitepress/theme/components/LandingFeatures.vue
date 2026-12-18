<template>
  <section class="mm-features" aria-labelledby="mm-features-title">
    <div class="mm-features__head mm-section-head">
      <p class="mm-kicker">Why it works</p>
      <h2 id="mm-features-title">A skill library that behaves like a system.</h2>
      <p>Not a folder of prompts — a versioned, machine-validated contract with a deterministic router in front of it.</p>
    </div>

    <div class="mm-bento">
      <article class="mm-card mm-card--router">
        <div class="mm-card__head">
          <span class="mm-card__kicker">Router</span>
          <i class="mm-card__icon ph ph-circuitry" aria-hidden="true"></i>
        </div>
        <h3>Same request in. Same route out.</h3>
        <p>
          Routing is deterministic Python — no model call, no network. One precedence ladder
          decides between a skill, an agent persona or a whole workflow chain, and the tests pin
          every rule.
        </p>
        <ol class="mm-ladder">
          <li><b>1</b><span>Persona invocation — <code>act as the security-reviewer</code></span></li>
          <li><b>2</b><span>Named test type — unit, integration, e2e, capability eval</span></li>
          <li><b>3</b><span>Unknown-cause failure routes to <code>debugging</code> first</span></li>
          <li><b>4</b><span>Longest curated phrase — 57 routes, 78 phrases</span></li>
          <li><b>5</b><span>Unambiguous frontmatter trigger fallback</span></li>
          <li><b>6</b><span>Workflow chain attached — 11 chains</span></li>
        </ol>
        <p class="mm-card__foot">mega_mind/router.py · deterministic · kind-aware skill / agent targets</p>
      </article>

      <article class="mm-card mm-card--standard">
        <div class="mm-card__head">
          <span class="mm-card__kicker">Contract</span>
          <i class="mm-card__icon ph ph-seal-check" aria-hidden="true"></i>
        </div>
        <h3>Gold Standard v2.0, on every skill</h3>
        <p>Twelve required sections per skill — including the ones most prompt libraries skip.</p>
        <div class="mm-chips">
          <span class="mm-chip mm-chip--accent">12 sections</span>
          <span class="mm-chip">Blocking Violations</span>
          <span class="mm-chip">Verification gates</span>
          <span class="mm-chip">Performance &amp; Cost</span>
          <span class="mm-chip">Anti-Patterns</span>
        </div>
      </article>

      <article class="mm-card mm-card--workflows">
        <div class="mm-card__head">
          <span class="mm-card__kicker">Execution</span>
          <i class="mm-card__icon ph ph-flow-arrow" aria-hidden="true"></i>
        </div>
        <h3>Workflows that chain</h3>
        <p class="mm-flow">
          <b>brainstorm</b> → plan → build → verify → review → <b>ship</b> → release → operate → learn
        </p>
        <p>
          Nine executable workflows backed by eleven routing chains — from a one-file bug fix to
          multi-agent feature delivery.
        </p>
      </article>

      <article class="mm-card mm-card--platforms">
        <div class="mm-card__head">
          <span class="mm-card__kicker">Install</span>
          <i class="mm-card__icon ph ph-terminal-window" aria-hidden="true"></i>
        </div>
        <h3>One command, seven tools</h3>
        <p>
          Install into one tool or several. <code>mmo doctor</code> hash-verifies every installed
          SKILL.md against the manifest.
        </p>
        <div class="mm-chips">
          <span class="mm-chip mm-chip--accent">Claude Code</span>
          <span class="mm-chip">Codex</span>
          <span class="mm-chip">Cursor</span>
          <span class="mm-chip">GitHub Copilot</span>
          <span class="mm-chip">OpenCode</span>
          <span class="mm-chip">Antigravity</span>
          <span class="mm-chip">pi</span>
        </div>
      </article>

      <article class="mm-card mm-card--validated">
        <div class="mm-card__head">
          <span class="mm-card__kicker">CI gate</span>
          <i class="mm-card__icon ph ph-shield-check" aria-hidden="true"></i>
        </div>
        <h3>Nothing hand-waved</h3>
        <ul class="mm-checks">
          <li>53/53 skills — 12 sections present</li>
          <li>78/78 curated phrases route correctly</li>
          <li>57 routes · 11 chains resolve</li>
          <li>11 validator checks · manifest fresh</li>
        </ul>
        <p class="mm-card__foot">CI matrix · ubuntu + windows · every PR</p>
      </article>

      <article class="mm-card mm-card--personas">
        <div class="mm-card__head">
          <span class="mm-card__kicker">Personas</span>
          <i class="mm-card__icon ph ph-users-three" aria-hidden="true"></i>
        </div>
        <h3>Eleven specialists on call</h3>
        <p>
          Invoke by name — <code>act as the security-reviewer</code> — and the router returns the
          agent persona, not a skill.
        </p>
        <div class="mm-chips">
          <span class="mm-chip">tech-lead</span>
          <span class="mm-chip">planner</span>
          <span class="mm-chip">architect</span>
          <span class="mm-chip">code-reviewer</span>
          <span class="mm-chip">qa-engineer</span>
          <span class="mm-chip">accessibility-auditor</span>
          <span class="mm-chip">adversarial-tester</span>
          <span class="mm-chip">security-reviewer</span>
          <span class="mm-chip">data-privacy-officer</span>
          <span class="mm-chip">incident-commander</span>
          <span class="mm-chip">release-manager</span>
        </div>
      </article>
    </div>
  </section>
</template>
