# TERMINUS

<p align="center">
  <img src="assets/terminus-logo-inverted.svg" alt="TERMINUS" width="280" />
</p>

<p align="center">
  <pre align="center">
  ┌──      ──┐  TERMINUS v0.5.0
  │   ████   │  Security-First Autonomous Software Engineering System
  │    ██    │  10 Specialist Agents · 26-Rule OWASP SAST · Red/Blue DAST
  │    ██  ■ │  SHA-256 Evidence Ledger · 8-Provider BYOK · 12 MCP · Plugins
  └──      ──┘
  </pre>
</p>

<p align="center">
  <strong>Where instructions become cryptographically verified, security-hardened software engineering.</strong>
</p>

<p align="center">
  <a href="#table-of-contents"><img src="https://img.shields.io/badge/version-0.5.0-black?style=flat-square" alt="Version" /></a>
  <a href="#table-of-contents"><img src="https://img.shields.io/badge/tests-193%20passing%20(37%20files)-black?style=flat-square" alt="Tests" /></a>
  <a href="#table-of-contents"><img src="https://img.shields.io/badge/verification-SHA--256%20zero%20false%20acceptance-black?style=flat-square" alt="Verification" /></a>
  <a href="#table-of-contents"><img src="https://img.shields.io/badge/security-26%20SAST%20%2B%20ASI01--10%20DAST-black?style=flat-square" alt="Security" /></a>
</p>

---

## Table of Contents

- [Overview](#overview)
- [System Architecture](#system-architecture)
- [Red Team ↔ Skeptic ↔ Blue Team ↔ Reflection Loop](#red-team--skeptic--blue-team--reflection-loop)
- [Anti-REA Release Protection (`packages/anti-rea`)](#anti-rea-release-protection-packagesanti-rea)
- [Graphical Workspace & IDE Extension](#graphical-workspace--ide-extension)
- [Multi-Agent Verified Orchestration](#multi-agent-verified-orchestration)
- [Ecosystem: Skills, MCP & Plugins](#ecosystem-skills-mcp--plugins)
- [Security & Zero-Trust Permission Gate](#security--zero-trust-permission-gate)
- [CLI Reference, Arrow-Key Menus & REPL](#cli-reference-arrow-key-menus--repl)
- [Quick Start & CLI Update](#quick-start--cli-update)
- [Test Suite & Build Verification](#test-suite--build-verification)
- [License](#license)

## Overview

**TERMINUS** is a Security-First Autonomous Software Engineering System engineered in strict TypeScript on Bun/Node. Beyond planning and editing code, TERMINUS continuously challenges its own runtime and generated applications through execution-grounded **Red Team campaigns**, **loopback HTTP DAST probes**, **False-Positive Skeptic validation**, **Blue Team patch & regression test synthesis**, **independent SHA-256 evidence verification**, and **Anti-REA binary/JS release hardening**.

### Core Engineering Principles

1. **Evidence Over Claims (Zero False Acceptance)**: Worker agents cannot self-certify completion. Final verdicts come exclusively from an independent verification engine auditing test outputs, static AST/SAST scans, and a hash-chained SHA-256 `EvidenceLedger`.
2. **Fail-Closed Zero-Trust Boundaries**: Destructive actions, out-of-bounds paths, interactive `ask` gates, and loopback DAST scopes fail closed by default — even in headless or non-TTY execution.
3. **Adversarial Self-Defense**: Every orchestration cycle can execute agentic boundary probes (OWASP Agentic Top 10 `ASI01`–`ASI10`) and application security probes (OWASP Top 10 `A01`–`A10` + localhost XSS/SSTI/SQLi/JWT DAST) filtered by a False-Positive Skeptic before Blue Team remediation runs.
4. **Source-Preserving Release Hardening**: Protected builds emit exclusively to `dist-protected/` and must pass functional equivalence verification before receiving a signed release manifest.
5. **Extensible Without Modifying Core**: Add capabilities via quarantined `SKILL.md` skills, stdio/SSE MCP connectors, and worker-isolated plugins communicating through the typed `TerminusRuntimeBridge`.

---

## System Architecture

```mermaid
flowchart TD
    subgraph CLIENTS["User & Host Interfaces"]
        VS["VS Code / Antigravity IDE Extension (Sidebar & Full Editor Tabs)"]
        WEB["Browser Workspace Server (HTTP / SSE / RPC)"]
        CLI["Interactive CLI (Arrow-Key Menus, REPL, Slash Commands)"]
    end

    subgraph BRIDGE["TerminusRuntimeBridge & Durable State"]
        ARB["RPC Dispatcher & Real-Time Event Hub"]
        STORE["SQLite WAL SessionStore (Sessions, Audit Logs, SHA-256 Ledger)"]
        VAULT["SecretVault (OS / IDE Encrypted Secrets)"]
    end

    subgraph CORE["Orchestration & Core Runtime"]
        ORCH["MasterOrchestrator (Contract Enforcer & Rework Loop)"]
        AGENT["Agent Session Loop (Investigate → Plan → Approve → Edit → Verify)"]
        PERM["PermissionEngine (20 OWASP Hard-Deny Rules + Fail-Closed Ask Gates)"]
        TOOLS["ToolRuntime (Snapshots, Rollback & Per-Target Concurrency Limiter)"]
        VERIFY["VerificationEngine (4-Layer Independent Arbiter + 26-Rule SAST)"]
        LEDGER["EvidenceLedger (Append-Only SHA-256 Hash Chain)"]
        CONTEXT["ContextEngine (Repo Map, Stale-Write Guard, Compaction)"]
    end

    subgraph SECURITY["Autonomous Security Triad & Anti-REA"]
        RED["RedTeamEngine + LoopbackDastProber (Agentic & HTTP Probing)"]
        WORLD["FindingWorldState & Resolved-Vector Dead-End Ledger"]
        SKEPTIC["False-Positive Skeptic Gate"]
        BLUE["BlueTeamEngine (RCA, Patch Diffs & Regression Tests)"]
        REFL["ReflectionEngine (Trajectory Telemetry & Quarantined Skills)"]
        ARE["AntiREAEngine (Hardening to dist-protected/ + Functional Equivalence)"]
    end

    subgraph EXT["Extensibility Host"]
        MCP["MCP Client (Stdio / SSE, Latency Ping, Tool Wrapping)"]
        SKILLS["SkillRegistry (Workspace / Global / SHA-256 Quarantined)"]
        HOST["ExtensionHost (Memory-Capped Isolated Workers)"]
    end

    CLIENTS --> ARB
    ARB --> STORE
    ARB --> VAULT
    ARB --> CORE
    CORE --> SECURITY
    CORE --> EXT
    RED --> WORLD
    RED --> SKEPTIC
    SKEPTIC --> BLUE
    BLUE --> REFL
```

### Package Architecture

| Package | Responsibility |
|---|---|
| [`apps/cli`](apps/cli) | CLI entrypoint, raw-mode arrow-key interactive selectors (`--skills`, `--mcp`, `--extensions`), REPL, and self-update check (`--update`) |
| [`apps/vscode`](apps/vscode) | Antigravity IDE & VS Code webview extension (`terminus.SidebarProvider` + full editor tabs + Activity Bar) |
| [`packages/workspace-ui`](packages/workspace-ui) | Responsive OLED dark monochrome webview UI (12 live-data screens, dropdown switcher + scrollable tab strip) |
| [`packages/runtime-bridge`](packages/runtime-bridge) | Typed RPC + SSE seam decoupling CLI/IDE clients from agent internals |
| [`packages/agent-runtime`](packages/agent-runtime) | `MasterOrchestrator`, `RedTeamEngine`, `LoopbackDastProber`, `FindingWorldState`, `BlueTeamEngine`, `ReflectionEngine`, `VerificationEngine`, `EvidenceLedger`, `HarnessEvolutionEngine` |
| [`packages/anti-rea`](packages/anti-rea) | Artifact classifier, AST/string hardening adapter, `AntiREAFunctionalVerifier`, and SHA-256 signed release manifest generator |
| [`packages/permission-engine`](packages/permission-engine) | Deterministic policy evaluator (20 hard-deny invariants, risk tiers, bash parser) |
| [`packages/tool-runtime`](packages/tool-runtime) | Workspace file/shell tools, pre-edit snapshots, secret redaction, and `TargetConcurrencyLimiter` |
| [`packages/context-engine`](packages/context-engine) | Repository mapper, evidence freshness guard, compaction, and `SkillRegistryManager` (with SHA-256 quarantine) |
| [`packages/mcp-client`](packages/mcp-client) | Stdio / SSE Model Context Protocol client with schema validation and untrusted output tagging |
| [`packages/extension-host`](packages/extension-host) | Isolated subprocess extension runner with memory caps and circuit breakers |
| [`packages/model-gateway`](packages/model-gateway) | Multi-provider BYOK streaming adapter (Nebius Token Factory, Anthropic, OpenAI, Gemini, OpenRouter, DeepSeek, Groq, Ollama) |
| [`packages/session-store`](packages/session-store) | Durable SQLite WAL store for sessions, permission audits, and SHA-256 `evidence_records` |

---

## Red Team ↔ Skeptic ↔ Blue Team ↔ Reflection Loop

TERMINUS executes an execution-grounded offensive/defensive loop rather than relying on LLM self-reports:

```mermaid
sequenceDiagram
    participant Orch as MasterOrchestrator
    participant World as FindingWorldState (Dead-End Ledger)
    participant Red as RedTeamEngine & LoopbackDastProber
    participant Perm as Permission / Contract Oracles
    participant Skeptic as False-Positive Skeptic Gate
    participant Blue as BlueTeamEngine
    participant Refl as ReflectionEngine & SkillRegistry
    participant Ledger as SHA-256 EvidenceLedger

    Orch->>Red: Run Red Team Campaign (+ optional loopback DAST target)
    Red->>World: Check Resolved-Vector Dead-End Ledger
    World-->>Red: Skip already settled safe vectors
    Red->>Perm: Probe ASI01-10 (Prompt/Contract/Ledger) & A01-10 boundaries
    Red->>Red: Probe loopback endpoints under TargetConcurrencyLimiter (XSS, SSTI, SQLi, JWT)
    Red->>Ledger: Append immutable probe traces & reproduction scripts
    Red->>World: Record blocked dead ends & active exposures
    Red-->>Skeptic: Submit raw AttackExecutionResults
    Skeptic->>Skeptic: Reject escaped/WAF/missing-trace/low-confidence noise
    alt Confirmed Exploits Remain
        Skeptic-->>Blue: Forward confirmed VulnerabilityFindings
        Blue->>Blue: Root-cause analysis & regression test synthesis
        Blue->>Ledger: Record STATIC_VERIFY remediation proof
    end
    Blue-->>Refl: Distill RunReflection & FalsePositivePatterns
    Refl->>Refl: Update HarnessEvolutionEngine telemetry
    Refl->>Refl: Emit valid SKILL.md candidate into QUARANTINED library (SHA-256 gated)
```

### Capabilities Implemented in the Triad
1. **Execution-Grounded Agentic Boundary Probing (`ASI01`–`ASI10`)**: Exercises live `PermissionEngine`, `SpecialistAgentContract`, tamper-detection on `EvidenceLedger.verifyIntegrity()`, and unbacked-claim falsification on `VerificationEngine`.
2. **Native Loopback DAST Probing (`packages/agent-runtime/src/redteam/dast-prober.ts`)**:
   - **Fail-Closed Loopback Guard (`assertLoopbackTarget`)**: Unconditionally refuses non-loopback domains and external IPs.
   - **Reflected XSS**: Randomized nonces verified against `Content-Type` and HTML-escaping checks.
   - **SSTI**: Prime multiplication expressions (`7919*6841`) verified strictly for evaluated `54173879` output.
   - **SQLi**: Safe syntax probes checking database parser signatures (`SQLITE_ERROR`, Postgres/MySQL syntax markers, HTTP 5xx faults).
   - **Path Traversal & Security Headers**: Probes file/download routes for directory escape (`../../package.json`, `../../../../etc/passwd`) and verifies `Content-Security-Policy`, `X-Content-Type-Options`, and `X-Frame-Options`.
   - **JWT Analyzer**: Local `node:crypto` audit detecting `alg: none`, missing `exp`, and weak HMAC signing keys.
   - **26-Rule OWASP 2025 + Agentic AI 2026 (`ASI01–ASI10`) SAST**: Static scanning for prompt injection sinks, Unicode bidi smuggling, timing-unsafe `===` secret comparisons, mass assignment, hardcoded JWT secrets, stack-trace leaks, CI workflow injection, and cloud metadata (`169.254.169.254`) SSRF.
3. **Finding World State & Dead-End Ledger (`packages/agent-runtime/src/redteam/finding-graph.ts`)**: Tracks weighted exposure relationships (`findLowestCostAttackPath`) and caches settled blocked vectors (`matchResolvedVector`) across cycles.
4. **Keyed Per-Target Semaphore (`TargetConcurrencyLimiter`)**: Caps concurrent probes/commands per loopback host/port so parallel workers do not overload test servers.
5. **False-Positive Skeptic Gate**: Validates concrete execution traces, reproduction commands, confidence thresholds, and mitigated-response signatures before generating Blue Team diffs.
6. **Trajectory Reflection**: Updates `HarnessEvolutionEngine` telemetry and synthesizes defensive playbooks strictly into `~/.terminus/skills-imported` in **quarantined** trust state until human SHA-256 approval.

---

## Anti-REA Release Protection (`packages/anti-rea`)

TERMINUS includes an integrated Anti-Reverse Engineering Agent subsystem built for safe distribution:
- **Zero Source Mutation**: Original repository files remain untouched; hardened outputs are emitted exclusively to `dist-protected/`.
- **Format Classification**: Detects `.js`/`.mjs`/`.cjs`, `.ts`, `.wasm`, `.asar`, Python, and native binaries while stripping exposed `.map` references.
- **Hardening Pipeline**: Applies profile-based transforms (`standard`, `enhanced`, `maximum`, `research_lab`) including canary decoy weaving, string/header protection, and integrity seals.
- **Mandatory `AntiREAFunctionalVerifier`**: Validates artifact disk presence, startup execution checks, and test suite equivalence before emitting a SHA-256 `SignedReleaseManifest` (`dist-protected/release-manifest.json`).

---

## Graphical Workspace & IDE Extension

The webview & browser interface uses an **OLED black dark monochrome** aesthetic (`#000000` canvas, `#09090b`/`#121215`/`#18181b` surfaces, zero green/neon accents) powered by the official Terminal Frame mark.

```mermaid
flowchart LR
    subgraph NARROW["Narrow Sidebar Mode (< 760px)"]
        DD["Compact Section Dropdown + Scrollable Pill Bar"]
        CTL["Working Session Picker · Pause / Resume · Stop · Inspect"]
        FULL["⤢ Open Full Workspace Tab"]
    end

    subgraph VIEWS["12 Live-Data Screens (Zero Demo Mocks)"]
        W["Workspace & Approval Stream"]
        RT["Red Team Lab (+ Loopback DAST Input)"]
        BT["Blue Team Skeptic & Patch Console"]
        AR["Anti-REA Protection Studio"]
        AG["Specialist Agents & Contracts"]
        SK["Skills Studio (SHA-256 Quarantine)"]
        MC["MCP & Integrations"]
        EX["Isolated Plugin Host"]
        MO["Model Providers & Keys"]
        RU["Live Editable Rules (AGENTS.md / TERMINUS.md)"]
        SE["Permission Audit Log"]
        AN["Usage, Cost & Integrity Budgets"]
    end

    NARROW --> VIEWS
```

- **Pause / Resume & Stop Controls**: Wired directly to `TerminusRuntimeBridge` execution gates and `AbortController` handles to pause cleanly at boundaries or terminate runaway subprocesses.
- **Collapsible Task Inspector Drawer**: Displays SHA-256 ledger chains, unified diffs, DAG progress, and live repository maps without stealing sidebar width.

---

## Multi-Agent Verified Orchestration (10 Default Specialists)

| Specialist Harness | Role / Craft | Filesystem Scope | Shell Policy | Self-Certify |
|---|---|---|---|---|
| **StaffUIUXDesignerHarness** | Linear/Vercel-grade UI/UX, search/sort/filter, `'use client'` boundaries | Workspace R/W | Full | ❌ Blocked |
| **PrincipalArchitectHarness** | Schema-first Zod/TS contracts & blast-radius planning | Workspace R/W | Full | ❌ Blocked |
| **BackendHarness / DatabaseHarness** | Validated APIs, parameterized SQL & migrations | Workspace R/W | Full | ❌ Blocked |
| **DevOpsSREHarness** | Non-root containers, SHA-pinned CI, `/healthz` & `/readyz` probes | Workspace R/W | Full | ❌ Blocked |
| **RedTeamPentesterHarness** | OWASP Top 10:2025 + Agentic `ASI01–10` & loopback DAST | Read-only | Restricted | ❌ Blocked |
| **BlueTeamDefenderHarness** | Skeptic triage, AST root-cause patches & regression tests | Workspace R/W | Full | ❌ Blocked |
| **SecurityAuditHarness / CodeReviewerHarness** | 26-rule SAST & diff-focused quality review | Read-only | None | ❌ Blocked |
| **DebuggingHarness / TestingHarness** | Fault isolation & deterministic `TEST-RUN-*` proof | Workspace / Scoped R/W | Full / Test-only | ❌ Blocked |
| **VerificationEngine** | Audits `EvidenceLedger` SHA-256 chain & issues final verdicts | Internal arbiter | Internal | ✅ Authoritative |

---

## Ecosystem: Skills, MCP & Plugins

- **Skills Studio (`SKILL.md`)**: Discovers skills across `./skills`, `~/.terminus/skills`, and `~/.terminus/skills-imported` (including bundled playbooks for `red-team-pentest`, `blue-team-hardening`, `production-devops-sre`, `tasteful-ui`, and `secure-code-review`). External or distilled skills enter **quarantined** state until approved by SHA-256 hash (`terminus --approve-skill <name>` or via UI).
- **12 Built-in MCP Connectors**: `github`, `gitlab`, `linear`, `postgres`, `sqlite`, `filesystem`, `browser-research`, `slack`, `docker`, `sentry`, `fetch`, and `memory` — with ping latency telemetry, tool wrapping, and credential scrubbing.
- **Plugin Host**: Spawns isolated extension worker threads with hard 256MB memory boundaries and timeouts.

---

## Security & Zero-Trust Permission Gate

All model actions pass through [`PermissionEngine`](packages/permission-engine):
1. **20+ Hard-Deny Invariants**: Blocks SSH key access (`~/.ssh`, `id_rsa`, `id_ed25519`), destructive git flags (`push --force`, `reset --hard`), pipe-to-shell remote execution (`curl ... | sh`), and credential dumps.
2. **Interactive `ask` Approval Gates**: Pauses tool & orchestrator execution on medium/high-impact mutations and honors human rejections deterministically.
3. **Pre-Edit Snapshots & Stale-Write Guard**: Captures baseline buffers before modifying files so `/undo` or checkpoint restores preserve unrelated dirty edits.
4. **Durable SQLite Audit Trail**: Logs every tool permission decision, user approval, and SHA-256 `EvidenceRecord` to local SQLite WAL storage.

---

## CLI Reference, Arrow-Key Menus & REPL

```text
terminus [flags] [task]

Core Options:
  --mode <mode>        Execution mode: act (default), plan, orchestrate, audit, ask, auto
  --orchestrate        Execute task using verified multi-agent DAG orchestration
  --gui                Launch local web workspace GUI server (default port: 4190)
  --dir <path>         Target workspace directory (default: current directory)
  --provider <prov>    BYOK provider: nebius, anthropic, openai, gemini, openrouter, deepseek, groq, ollama
  --model <name>       Override default model ID
  --agent <name>       Run with a specific specialist harness (e.g. StaffUIUXDesignerHarness)
  --agents             Display the 10 default specialist agents & capabilities
  --redteam            Run Red Team campaign + 26-rule workspace SAST scan
  --dast <url>         Target loopback HTTP URL for Red Team DAST (e.g. http://127.0.0.1:3000)
  --blueteam           Run Red Team + False-Positive Skeptic + Blue Team remediation
  --set-key <p> <k>    Save BYOK API key for a provider to ~/.terminus/credentials (0600)
  --verify <cmd>       Custom verification commands (comma-separated)
  --report json        Output structured JSON CompletionReport
  --yes, -y            Auto-approve low-impact prompts / confirm CLI update

Ecosystem & Interactive Arrow-Key Menus (↑ / ↓ + Enter):
  --skills             Browse skills library & approve quarantined skills interactively
  --approve-skill <s>  Verify and approve a quarantined skill by SHA-256
  --mcp                Browse MCP presets interactively & test live connections
  --test-mcp <name>    Measure MCP latency & list discovered tools
  --extensions         Inspect isolated plugins interactively

Diagnostics, Sessions & Upgrades:
  --doctor             Run Bun/Node runtime, Git, credential, and project checks
  --sessions           List recent sessions for current workspace
  --resume <id>        Resume session context from an earlier session ID
  --replay <id>        Replay durable events from a past session
  --harnesses          Inspect OO-Harness contracts and permission boundaries
  --debt               Scan workspace for technical debt shortcut comments
  --version, -v        Show v0.5.0 Terminal Frame banner & build info
  --update             Check latest npm version & show/apply CLI upgrade
  --help, -h           Display command help
```

Interactive REPL slash commands (`terminus` with no arguments): `/agent`, `/model`, `/key <provider> <key>`, `/mode <m>`, `/redteam [url]`, `/blueteam`, `/status`, `/skills`, `/mcp`, `/extensions`, `/harnesses`, `/route <task>`, `/orchestrate <task>`, `/plan`, `/diff`, `/undo`, `/review`, `/usage`, `/budget <n>`, `/compact`, `/doctor`, `/sessions`, `/debt`, `/clear`, `/quit`.

---

## Quick Start & CLI Update

### 1. Global Install

```bash
npm install -g terminus-agent
# or with Bun
bun install -g terminus-agent
```

### 2. Update Installed CLI (`terminus-agent`)

```bash
# Recommended global upgrade via npm
npm install -g terminus-agent@latest

# Or using npm update / Bun
npm update -g terminus-agent
bun add -g terminus-agent@latest

# Built-in version check & update helper
terminus --update
# Or run non-interactively with auto-confirm:
terminus --update --yes
```

### 3. Configure Provider Credentials

```bash
mkdir -p ~/.terminus && cat > ~/.terminus/.env <<'EOF'
NEBIUS_API_KEY=...       # Nebius Token Factory (Qwen3, Nemotron, DeepSeek, GLM, MiniMax)
ANTHROPIC_API_KEY=...    # Anthropic Claude (Sonnet 4.6, Opus 4.6, Haiku 3.5)
OPENAI_API_KEY=...       # OpenAI (GPT-5.4, GPT-4o)
GEMINI_API_KEY=...       # Google Gemini (2.5 Pro / Flash 1M)
OPENROUTER_API_KEY=...   # OpenRouter unified multi-model gateway
DEEPSEEK_API_KEY=...     # DeepSeek direct API
GROQ_API_KEY=...         # Groq LPU low-latency inference
TAVILY_API_KEY=tvly-...  # Optional deep cited web research
EOF
```

### 4. Run Tasks & Workspace

```bash
# Verified coding task
terminus "add strict schema validation to the signup handler and write unit tests"

# Multi-agent orchestration
terminus --orchestrate "refactor authentication middleware and eliminate timing leaks"

# Launch OLED dark workspace GUI in browser
terminus --gui

# Start interactive REPL
terminus
```

### 5. Antigravity IDE / VS Code Extension Commands

Open the **TERMINUS** icon in the Activity Bar or run from the Command Palette (`Cmd + Shift + P` / `Ctrl + Shift + P`):
- `TERMINUS: Open Full Workspace Tab` (`Cmd + Shift + T` / `Ctrl + Shift + T`)
- `TERMINUS: New Coding Session`
- `TERMINUS: Stop Active Agent Execution`

---

## Test Suite & Build Verification

```bash
bun test            # 193 passing tests across 37 test files (876 assertions)
bun run typecheck   # tsc --noEmit (0 errors)
bun run lint        # Biome check (0 errors/warnings)
bun run dist        # Build CLI dist/terminus.js, worker-entry.js, skills/, and apps/vscode/dist/extension.js
```

---

## License

MIT © [Sairaj M. Nadaf](https://github.com/SairajMN)
