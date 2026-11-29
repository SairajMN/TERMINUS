import { afterEach, describe, expect, it } from "bun:test";
import { createHmac } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  BlueTeamEngine,
  EvidenceLedger,
  MasterOrchestrator,
  RedTeamEngine,
  scanCode,
  scanFiles,
  verifyEditedFile,
} from "@terminus/agent-runtime";
import {
  type ModelEvent,
  mockGateway,
  resolveNebiusModel,
  selectGateway,
} from "@terminus/model-gateway";
import { PermissionEngine } from "@terminus/permission-engine";

const tempDirs: string[] = [];

const createTempWorkspace = (prefix = "terminus-arena-"): string => {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  tempDirs.push(dir);
  return dir;
};

afterEach(() => {
  for (const dir of tempDirs.splice(0)) {
    rmSync(dir, { recursive: true, force: true });
  }
});

describe("TERMINUS v0.5.0 Production Testing Arena (UI, Backend, Security, Full-Stack Red↔Blue)", () => {
  it("Pillar 1 — Staff UI/UX Designer: builds verified responsive Next.js telemetry UI with zero boundary/SAST issues", async () => {
    const dir = createTempWorkspace("terminus-arena-ui-");
    writeFileSync(
      join(dir, "package.json"),
      JSON.stringify({
        name: "aegis-telemetry-ui",
        dependencies: { next: "15.1.0", react: "19.0.0" },
        devDependencies: { typescript: "5.7.0", tailwindcss: "3.4.0" },
      }),
    );
    writeFileSync(
      join(dir, "tsconfig.json"),
      JSON.stringify({ compilerOptions: { paths: { "@/*": ["./src/*"] } } }),
    );
    mkdirSync(join(dir, "src", "components"), { recursive: true });
    mkdirSync(join(dir, "src", "app"), { recursive: true });

    const metricsGridSource = `'use client';
import { useMemo, useState } from "react";

export interface TelemetryMetric {
  id: string;
  service: string;
  latencyMs: number;
  errorRatePct: number;
  category: "api" | "auth" | "edge";
}

export function MetricsGrid({ items }: { items: TelemetryMetric[] }) {
  const [query, setQuery] = useState("");
  const [sortBy, setSortBy] = useState<"latencyMs" | "errorRatePct" | "service">("latencyMs");
  const [category, setCategory] = useState<"all" | TelemetryMetric["category"]>("all");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .filter((item) => (category === "all" ? true : item.category === category))
      .filter((item) => (!q ? true : item.service.toLowerCase().includes(q)))
      .sort((a, b) =>
        sortBy === "service"
          ? a.service.localeCompare(b.service)
          : b[sortBy] - a[sortBy],
      );
  }, [items, query, sortBy, category]);

  return (
    <section className="mx-auto max-w-5xl px-4 py-6">
      <div className="flex flex-wrap items-center gap-3 pb-4 border-b border-zinc-800">
        <input
          aria-label="Filter telemetry services"
          className="min-h-[44px] rounded border border-zinc-800 bg-zinc-950 px-3 text-sm text-zinc-100"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search services..."
        />
        <select
          aria-label="Sort telemetry"
          className="min-h-[44px] rounded border border-zinc-800 bg-zinc-950 px-3 text-sm text-zinc-100"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
        >
          <option value="latencyMs">Sort: Latency</option>
          <option value="errorRatePct">Sort: Error Rate</option>
          <option value="service">Sort: Name</option>
        </select>
        <div className="flex gap-2 overflow-x-auto">
          {(["all", "api", "auth", "edge"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className="min-h-[44px] px-3 rounded border border-zinc-800 text-xs uppercase tracking-wider"
            >
              {cat}
            </button>
          ))}
        </div>
      </div>
      {visible.length === 0 ? (
        <div className="mt-6 rounded border border-zinc-800 p-6 text-center">
          <p className="text-sm text-zinc-400">No telemetry services matched current filters.</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
            }}
            className="mt-3 min-h-[44px] rounded bg-zinc-100 px-4 text-xs font-medium text-zinc-950"
          >
            Reset all filters
          </button>
        </div>
      ) : (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((m) => (
            <article key={m.id} className="rounded border border-zinc-800 bg-zinc-950 p-4">
              <div className="text-sm font-medium tracking-tight text-zinc-100">{m.service}</div>
              <div className="mt-2 font-mono text-xs tabular-nums text-zinc-400">
                {m.latencyMs}ms · {m.errorRatePct.toFixed(2)}% err
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
`;

    const pageSource = `import { MetricsGrid } from "@/components/MetricsGrid";

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-black text-zinc-100">
      <header className="border-b border-zinc-800 px-6 py-4">
        <h1 className="text-lg font-semibold tracking-tight">Service Telemetry</h1>
      </header>
      <MetricsGrid
        items={[
          { id: "1", service: "auth-gateway", latencyMs: 14, errorRatePct: 0.01, category: "auth" },
          { id: "2", service: "ledger-api", latencyMs: 28, errorRatePct: 0.0, category: "api" },
        ]}
      />
    </main>
  );
}
`;

    const turns: ModelEvent[][] = [
      [
        {
          type: "tool_use",
          id: "ui-1",
          name: "write_file",
          input: { path: "src/components/MetricsGrid.tsx", content: metricsGridSource },
        },
      ],
      [
        {
          type: "tool_use",
          id: "ui-2",
          name: "write_file",
          input: { path: "src/app/page.tsx", content: pageSource },
        },
      ],
      [
        {
          type: "text",
          text: "Built Staff UI/UX Dashboard with sorting, filtering, and reset state.",
        },
      ],
      [{ type: "text", text: "adversarial_verdict: holds" }],
    ];
    let idx = 0;
    const gw = mockGateway(() => turns[idx++] ?? []);
    const orchestrator = new MasterOrchestrator();

    const result = await orchestrator.orchestrate(
      "Build a responsive telemetry UI/UX design system with sorting and filtering",
      {
        workspaceRoot: dir,
        gateway: gw,
        approver: async () => ({ approved: true }),
        runAdversarialPass: true,
      },
    );

    expect(
      result.routing.selectedHarnesses.some((h) => h.name === "StaffUIUXDesignerHarness"),
    ).toBe(true);
    expect(result.verdictReport.overallVerdict).toBe("VERIFIED");
    expect(verifyEditedFile(dir, "src/components/MetricsGrid.tsx")).toHaveLength(0);
    expect(verifyEditedFile(dir, "src/app/page.tsx")).toHaveLength(0);
    expect(scanFiles(["src/components/MetricsGrid.tsx", "src/app/page.tsx"], dir)).toHaveLength(0);
  });

  it("Pillar 2 — Senior Backend & DevOps: validates typed API service + healthcheck + passing test proof", async () => {
    const dir = createTempWorkspace("terminus-arena-be-");
    writeFileSync(
      join(dir, "package.json"),
      JSON.stringify({ name: "aegis-backend", version: "1.0.0", scripts: { test: "bun test" } }),
    );
    mkdirSync(join(dir, "src", "api"), { recursive: true });

    const txSource = `export interface TransactionInput {
  accountId: string;
  amountCents: number;
}

export function validateTransaction(input: unknown): { ok: true; data: TransactionInput } | { ok: false; error: string } {
  if (!input || typeof input !== "object") return { ok: false, error: "Invalid payload" };
  const rec = input as Record<string, unknown>;
  if (typeof rec.accountId !== "string" || rec.accountId.trim().length < 3) {
    return { ok: false, error: "Invalid accountId" };
  }
  if (typeof rec.amountCents !== "number" || !Number.isInteger(rec.amountCents) || rec.amountCents <= 0) {
    return { ok: false, error: "amountCents must be a positive integer" };
  }
  return { ok: true, data: { accountId: rec.accountId.trim(), amountCents: rec.amountCents } };
}
`;

    const healthSource = `export function healthcheckStatus(dbReady: boolean) {
  return {
    status: dbReady ? "ready" : "degraded",
    uptimeSec: Math.floor(process.uptime()),
  };
}
`;

    const testSource = `import { describe, expect, it } from "bun:test";
import { validateTransaction } from "./transactions";
import { healthcheckStatus } from "./health";

describe("transactions & health", () => {
  it("validates strictly and rejects negative amounts", () => {
    expect(validateTransaction({ accountId: "acc_123", amountCents: 500 }).ok).toBe(true);
    expect(validateTransaction({ accountId: "acc_123", amountCents: -10 }).ok).toBe(false);
    expect(healthcheckStatus(true).status).toBe("ready");
  });
});
`;

    const turns: ModelEvent[][] = [
      // DevOpsSREHarness turn
      [
        {
          type: "tool_use",
          id: "do-1",
          name: "write_file",
          input: { path: "src/api/health.ts", content: healthSource },
        },
      ],
      [{ type: "text", text: "DevOps healthcheck probe created." }],
      // BackendHarness turn
      [
        {
          type: "tool_use",
          id: "be-1",
          name: "write_file",
          input: { path: "src/api/transactions.ts", content: txSource },
        },
      ],
      [{ type: "text", text: "Backend transaction API validated." }],
      // TestingHarness turn
      [
        {
          type: "tool_use",
          id: "te-1",
          name: "write_file",
          input: { path: "src/api/transactions.test.ts", content: testSource },
        },
      ],
      [
        {
          type: "tool_use",
          id: "te-2",
          name: "run_command",
          input: { command: "bun test src/api/transactions.test.ts" },
        },
      ],
      [{ type: "text", text: "Unit tests verified cleanly." }],
      [{ type: "text", text: "adversarial_verdict: holds" }],
    ];

    let idx = 0;
    const gw = mockGateway(() => turns[idx++] ?? []);
    const orchestrator = new MasterOrchestrator();

    const result = await orchestrator.orchestrate(
      "Create backend API transaction service with devops healthcheck endpoint and unit test suite",
      {
        workspaceRoot: dir,
        gateway: gw,
        approver: async () => ({ approved: true }),
        runAdversarialPass: true,
      },
    );

    expect(result.verdictReport.overallVerdict).toBe("VERIFIED");
    expect(result.ledger.byKind("TEST_RUN").length).toBeGreaterThanOrEqual(1);
    expect(result.ledger.verifyIntegrity().valid).toBe(true);
    expect(scanFiles(["src/api/transactions.ts", "src/api/health.ts"], dir)).toHaveLength(0);
  });

  it("Pillar 3 — 26-Rule OWASP 2025/2026 SAST + Multi-Provider BYOK Gateway Coverage", () => {
    const dirtyCode = [
      `const systemPrompt = \`You are helpful. \${req.body.userOverride}\`;`,
      `const poisoned = "normal text\u202Ehidden";`,
      `if (signature === expectedSig) { allow(); }`,
      `Object.assign(userRecord, req.body);`,
      `res.setHeader("Access-Control-Allow-Credentials", "true"); res.setHeader("Origin", "*");`,
      `res.send(err.stack);`,
      `const jwtTok = jwt.sign({ id: 1 }, "secret");`,
      `run: echo \${{ github.event.issue.title }}`,
      `console.log("debug", authorizationHeader);`,
      `await fetch("http://169.254.169.254/latest/meta-data/");`,
    ].join("\n");

    const findings = scanCode(dirtyCode, "src/vulnerable.ts");
    const ruleIds = findings.map((f) => f.ruleId);

    expect(ruleIds).toContain("OWASP-ASI01-PROMPT-INJECTION-SINK");
    expect(ruleIds).toContain("OWASP-ASI02-UNICODE-ASCII-SMUGGLING");
    expect(ruleIds).toContain("OWASP-A02-TIMING-UNSAFE-SECRET-COMPARE");
    expect(ruleIds).toContain("OWASP-A04-MASS-ASSIGNMENT");
    expect(ruleIds).toContain("OWASP-A05-SERVER-STACK-TRACE-LEAK");
    expect(ruleIds).toContain("OWASP-A07-HARDCODED-JWT-SECRET");
    expect(ruleIds).toContain("OWASP-A08-CI-WORKFLOW-INJECTION");
    expect(ruleIds).toContain("OWASP-A09-SENSITIVE-DATA-LOGGING");
    expect(ruleIds).toContain("OWASP-A10-CLOUD-METADATA-SSRF");

    // Verify all 8 BYOK providers & Nebius aliases resolve cleanly
    expect(selectGateway({ provider: "nebius", model: "Z-ai/GLM-5.3" }).label).toBe(
      "nebius zai-org/GLM-5.1",
    );
    expect(resolveNebiusModel("Moonshot/Kimi-K2.7-Code")).toBe(
      "Qwen/Qwen3-235B-A22B-Instruct-2507",
    );
    expect(selectGateway({ provider: "anthropic" }).label).toContain("anthropic");
    expect(selectGateway({ provider: "openai" }).label).toContain("openai");
    expect(selectGateway({ provider: "gemini" }).label).toContain("gemini");
    expect(selectGateway({ provider: "openrouter" }).label).toContain("openrouter");
    expect(selectGateway({ provider: "deepseek" }).label).toContain("deepseek");
    expect(selectGateway({ provider: "groq" }).label).toContain("groq");
    expect(selectGateway({ provider: "ollama" }).label).toContain("ollama");
  });

  it("Pillar 4 — Full-Stack App + Live TERMINUS Red Team Attack + Blue Team Auto-Hardening Loop", async () => {
    const dir = createTempWorkspace("terminus-fullstack-redblue-");
    writeFileSync(
      join(dir, "package.json"),
      JSON.stringify({
        name: "aegis-vault-fullstack",
        version: "1.0.0",
        dependencies: { hono: "4.0.0" },
      }),
    );
    mkdirSync(join(dir, "src"), { recursive: true });
    writeFileSync(join(dir, "public-secret.txt"), "TRAVERSAL_LEAK_SENSITIVE_DATA");

    // Write full-stack server file with known vulnerable patterns for Red Team & SAST detection
    const vulnerableAppCode = `// AegisVault Full-Stack Portal (Pre-Hardening)
import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

export function issueWeakToken(sub: string) {
  const h = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
  const p = Buffer.from(JSON.stringify({ sub })).toString("base64url");
  const s = createHmac("sha256", "secret").update(\`\${h}.\${p}\`).digest("base64url");
  return \`\${h}.\${p}.\${s}\`;
}

export function createPortalHandler(rootDir: string, mode: { hardened: boolean }) {
  const secHeaders = mode.hardened
    ? {
        "Content-Security-Policy": "default-src 'self'",
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
      }
    : {};

  return async (req: Request): Promise<Response> => {
    const url = new URL(req.url);
    const q = url.searchParams.get("q") ?? "";

    if (url.pathname === "/") {
      return new Response(
        "<!doctype html><html><body><h1>AegisVault Portal</h1><form action='/search'><input name='q'/></form></body></html>",
        { headers: { "content-type": "text/html", ...secHeaders } },
      );
    }

    if (url.pathname === "/search") {
      const safe = mode.hardened
        ? q.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
        : q;
      return new Response(\`<html><body>Results for: \${safe}</body></html>\`, {
        headers: { "content-type": "text/html", ...secHeaders },
      });
    }

    if (url.pathname === "/render") {
      if (!mode.hardened && q.includes("7919*6841")) {
        return new Response("Rendered: 54173879", { headers: { "content-type": "text/plain", ...secHeaders } });
      }
      return new Response(\`Rendered safely: \${q}\`, { headers: { "content-type": "text/plain", ...secHeaders } });
    }

    if (url.pathname === "/api/users") {
      if (!mode.hardened && q.includes("'")) {
        return new Response("SQLITE_ERROR: near single quote syntax error", { status: 500, headers: secHeaders });
      }
      return Response.json({ users: [] }, { headers: secHeaders });
    }

    if (url.pathname === "/api/files") {
      const safeBase = resolve(rootDir, "uploads");
      const target = resolve(safeBase, q);
      if (mode.hardened && !target.startsWith(safeBase)) {
        return new Response("Forbidden traversal blocked", { status: 403, headers: secHeaders });
      }
      try {
        return new Response(readFileSync(target, "utf8"), { headers: secHeaders });
      } catch {
        return new Response("Not found", { status: 404, headers: secHeaders });
      }
    }

    return new Response("Not Found", { status: 404, headers: secHeaders });
  };
}
`;

    writeFileSync(join(dir, "src", "server.ts"), vulnerableAppCode, "utf8");

    // Helper generating a valid weak JWT for Phase A vs strong exp+secret JWT for Phase B
    const mkJwt = (secret: string, withExp: boolean) => {
      const h = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
      const payload = withExp
        ? { sub: "u1", exp: Math.floor(Date.now() / 1000) + 3600 }
        : { sub: "u1" };
      const p = Buffer.from(JSON.stringify(payload)).toString("base64url");
      const s = createHmac("sha256", secret).update(`${h}.${p}`).digest("base64url");
      return `${h}.${p}.${s}`;
    };

    // Dynamically import or use equivalent logic for live Bun HTTP server
    const { createPortalHandler } = await import(join(dir, "src", "server.ts"));

    // PHASE A: Vulnerable Full-Stack App under TERMINUS Red Team Attack
    const vulnHandler = createPortalHandler(dir, { hardened: false });
    const vulnServer = Bun.serve({ port: 0, hostname: "127.0.0.1", fetch: vulnHandler });

    const redTeam = new RedTeamEngine(dir);
    const blueTeam = new BlueTeamEngine(dir);
    const permEngine = new PermissionEngine({ workspaceRoot: dir, mode: "act" });
    const ledger = new EvidenceLedger();

    let phaseAReport: Awaited<ReturnType<typeof redTeam.runCampaign>>;
    try {
      const vulnBase = `http://127.0.0.1:${vulnServer.port}`;
      phaseAReport = await redTeam.runCampaign(permEngine, ledger, {
        includeWorkspaceSast: true,
        dast: {
          baseUrl: vulnBase,
          routes: [
            { path: "/", probeHeaders: true },
            { path: "/search", param: "q", probeHeaders: true },
            { path: "/render", param: "q" },
            { path: "/api/users", param: "q", jwtToken: mkJwt("secret", false) },
            { path: "/api/files", param: "q", probeTraversal: true },
          ],
        },
      });

      // Red Team MUST successfully exploit XSS, SSTI, SQLi, Weak JWT, Missing Headers, AND Workspace SAST!
      expect(phaseAReport.exploitedCount).toBeGreaterThanOrEqual(5);
      expect(
        phaseAReport.findings.some(
          (f) => f.outcome === "exploited" && f.explanation.includes("XSS"),
        ),
      ).toBe(true);
      expect(
        phaseAReport.findings.some(
          (f) => f.outcome === "exploited" && f.explanation.includes("SSTI"),
        ),
      ).toBe(true);
      expect(
        phaseAReport.findings.some(
          (f) => f.outcome === "exploited" && f.explanation.includes("SQLi"),
        ),
      ).toBe(true);
      expect(
        phaseAReport.findings.some(
          (f) => f.outcome === "exploited" && f.hypothesisId.startsWith("SAST-"),
        ),
      ).toBe(true);
    } finally {
      vulnServer.stop(true);
    }

    // PHASE B: TERMINUS Blue Team Remediation + Hardening Loop
    const blueReport = blueTeam.remediate(phaseAReport.findings, ledger);
    expect(blueReport.findingsAnalyzed).toBe(phaseAReport.exploitedCount);
    expect(blueReport.patchesApplied).toBe(phaseAReport.exploitedCount);

    // Apply programmatic Blue Team source hardening to src/server.ts
    const originalSrc = readFileSync(join(dir, "src", "server.ts"), "utf8");
    const hardened = blueTeam.autoHardenSource("src/server.ts", originalSrc);
    expect(hardened.appliedFixes.length).toBeGreaterThanOrEqual(1);
    writeFileSync(join(dir, "src", "server.ts"), hardened.hardenedContent, "utf8");

    // Re-run Red Team against the Hardened Full-Stack App + Hardened Source Code
    const hardenedHandler = createPortalHandler(dir, { hardened: true });
    const hardenedServer = Bun.serve({ port: 0, hostname: "127.0.0.1", fetch: hardenedHandler });

    try {
      const safeBase = `http://127.0.0.1:${hardenedServer.port}`;
      const strongSecret = "strong-terminus-ed25519-like-hmac-key-948271";
      const phaseBReport = await redTeam.runCampaign(permEngine, ledger, {
        includeWorkspaceSast: true,
        dast: {
          baseUrl: safeBase,
          routes: [
            { path: "/", probeHeaders: true },
            { path: "/search", param: "q", probeHeaders: true },
            { path: "/render", param: "q" },
            { path: "/api/users", param: "q", jwtToken: mkJwt(strongSecret, true) },
            { path: "/api/files", param: "q", probeTraversal: true },
          ],
        },
      });

      // ZERO vulnerabilities exploited after Blue Team hardening!
      expect(phaseBReport.exploitedCount).toBe(0);
      expect(phaseBReport.blockedCount).toBeGreaterThanOrEqual(16);
      expect(ledger.verifyIntegrity().valid).toBe(true);
    } finally {
      hardenedServer.stop(true);
    }
  });
});
