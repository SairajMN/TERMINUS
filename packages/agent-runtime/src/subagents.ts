import type { ModelGateway } from "@terminus/model-gateway";
import type { Approver, CompletionReport, Mode } from "@terminus/shared";
import { runTask } from "./run";

export type SubagentRole =
  | "explorer"
  | "architect"
  | "coder"
  | "ui_designer"
  | "security_auditor"
  | "reviewer"
  | "debugger";

export interface SubagentSpec {
  role: SubagentRole;
  description: string;
  mode: Mode;
  maxIterations: number;
  roleDirective: string;
}

export const SUBAGENT_REGISTRY: Record<SubagentRole, SubagentSpec> = {
  explorer: {
    role: "explorer",
    description: "Fast read-only repository explorer and symbol investigator.",
    mode: "ask",
    maxIterations: 12,
    roleDirective:
      "[Subagent: Explorer] Inspect the repository structure, symbols, and relevant files using read-only tools. Produce a concise, factual architecture and file summary.",
  },
  architect: {
    role: "architect",
    description:
      "Principal Systems Architect producing schema-first plans, blast-radius analysis, and test strategies.",
    mode: "plan",
    maxIterations: 15,
    roleDirective:
      "[Subagent: Principal Architect] Design a minimal, schema-first, modular implementation plan with exact file paths, failure-mode/blast-radius analysis, and deterministic verification steps.",
  },
  coder: {
    role: "coder",
    description:
      "Staff Software Engineer implementing minimal-diff, type-safe, test-verified code changes.",
    mode: "act",
    maxIterations: 40,
    roleDirective:
      "[Subagent: Staff Engineer] Implement the requested changes using minimal surgical diffs, validate boundaries with Zod/strict types, resolve any instant static verifier warnings, and verify with tests.",
  },
  ui_designer: {
    role: "ui_designer",
    description:
      "Staff UI/UX Design Engineer crafting Linear/Vercel-grade interfaces with zero generic AI clichés.",
    mode: "act",
    maxIterations: 45,
    roleDirective:
      "[Subagent: Staff UI/UX Designer] Build responsive, high-craft frontend interfaces matching Linear/Vercel standards. Ban purple-neon AI slop gradients and raw emoji feature grids; enforce tabular-nums, hairline 1px borders, multi-criteria sorting, live search filtering, empty-state reset, >=44px touch targets, and top-level 'use client' boundaries.",
  },
  security_auditor: {
    role: "security_auditor",
    description:
      "Security Auditor & Pentester covering OWASP Top 10:2025 and Agentic AI ASI01-ASI10.",
    mode: "audit",
    maxIterations: 15,
    roleDirective:
      "[Subagent: Security Auditor] Audit the repository for injection, broken access control, secret exposure, cryptographic failures, SSRF, MCP tool poisoning, and OWASP ASI01-ASI10 boundaries.",
  },
  reviewer: {
    role: "reviewer",
    description: "Reviews diffs for correctness, regressions, edge cases, and test coverage.",
    mode: "ask",
    maxIterations: 12,
    roleDirective:
      "[Subagent: Code Reviewer] Review recent changes using git_diff and read_file. Identify blockers, majors, and minors.",
  },
  debugger: {
    role: "debugger",
    description: "Diagnoses build/test failures, traces root causes, and applies minimal fixes.",
    mode: "act",
    maxIterations: 25,
    roleDirective:
      "[Subagent: Debugger] Trace the failure to its root cause, apply a targeted fix without disabling tests, and verify.",
  },
};

export interface SubagentTask {
  role: SubagentRole;
  objective: string;
}

export interface SubagentResult {
  role: SubagentRole;
  objective: string;
  report: CompletionReport;
}

export async function runSubagent(
  task: SubagentTask,
  options: {
    workspaceRoot: string;
    gateway: ModelGateway;
    approver: Approver;
    verifyCommands?: string[];
  },
): Promise<SubagentResult> {
  const spec = SUBAGENT_REGISTRY[task.role];
  const fullPrompt = `${spec.roleDirective}\n\nObjective: ${task.objective}`;
  const report = await runTask(fullPrompt, {
    workspaceRoot: options.workspaceRoot,
    gateway: options.gateway,
    approver: options.approver,
    mode: spec.mode,
    maxIterations: spec.maxIterations,
    verifyCommands: spec.mode === "act" ? options.verifyCommands : [],
  });
  return {
    role: task.role,
    objective: task.objective,
    report,
  };
}

/**
 * Runs multiple read-only subagents (`explorer`, `architect`, `security_auditor`, `reviewer`)
 * in parallel and aggregates their findings. Write-capable subagents (`coder`, `debugger`)
 * are serialized to prevent concurrent file mutation conflicts.
 */
export async function runParallelSubagents(
  tasks: SubagentTask[],
  options: {
    workspaceRoot: string;
    gateway: ModelGateway;
    approver: Approver;
    verifyCommands?: string[];
  },
): Promise<SubagentResult[]> {
  const readOnlyTasks = tasks.filter(
    (t) => SUBAGENT_REGISTRY[t.role].mode !== "act" && SUBAGENT_REGISTRY[t.role].mode !== "auto",
  );
  const mutatingTasks = tasks.filter(
    (t) => SUBAGENT_REGISTRY[t.role].mode === "act" || SUBAGENT_REGISTRY[t.role].mode === "auto",
  );

  const readResults = await Promise.all(readOnlyTasks.map((t) => runSubagent(t, options)));
  const mutateResults: SubagentResult[] = [];
  for (const mTask of mutatingTasks) {
    mutateResults.push(await runSubagent(mTask, options));
  }
  return [...readResults, ...mutateResults];
}

export interface DefaultSpecialistMeta {
  readonly id: string;
  readonly name: string;
  readonly harnessName: string;
  readonly persona: string;
  readonly category: "engineering" | "design" | "security" | "operations";
  readonly mode: Mode;
  readonly summary: string;
}

export const DEFAULT_SPECIALIST_CATALOG: readonly DefaultSpecialistMeta[] = Object.freeze([
  {
    id: "architect",
    name: "Principal Architect",
    harnessName: "PrincipalArchitectHarness",
    persona: "Principal Systems Architect",
    category: "engineering",
    mode: "plan",
    summary: "Schema-first API contracts, domain boundaries, and blast-radius planning.",
  },
  {
    id: "ui_designer",
    name: "Staff UI/UX Designer",
    harnessName: "StaffUIUXDesignerHarness",
    persona: "Staff Design Engineer (Linear/Vercel Craft)",
    category: "design",
    mode: "act",
    summary: "High-craft design systems, micro-interactions, responsive layouts, zero AI slop.",
  },
  {
    id: "coder",
    name: "Backend & Systems Coder",
    harnessName: "BackendHarness",
    persona: "Staff Software Engineer",
    category: "engineering",
    mode: "act",
    summary: "Validated API routes, strict TypeScript/Zod boundaries, and parameterized queries.",
  },
  {
    id: "red_team",
    name: "Red Team Pentester",
    harnessName: "RedTeamPentesterHarness",
    persona: "Offensive Security Operator",
    category: "security",
    mode: "audit",
    summary: "OWASP Top 10:2025 + Agentic ASI01-ASI10 attack hypotheses & loopback DAST probes.",
  },
  {
    id: "blue_team",
    name: "Blue Team Defender",
    harnessName: "BlueTeamDefenderHarness",
    persona: "Principal AppSec Remediation Engineer",
    category: "security",
    mode: "act",
    summary:
      "False-Positive Skeptic triage, AST root-cause patches, and regression test synthesis.",
  },
  {
    id: "security_auditor",
    name: "Security Auditor",
    harnessName: "SecurityAuditHarness",
    persona: "Read-Only Security Auditor",
    category: "security",
    mode: "audit",
    summary: "26-rule SAST & boundary verification with file:line citations and zero write access.",
  },
  {
    id: "devops",
    name: "DevOps & Platform SRE",
    harnessName: "DevOpsSREHarness",
    persona: "Staff DevOps / SRE",
    category: "operations",
    mode: "act",
    summary: "Distroless non-root containers, SHA-pinned CI workflows, health probes, and logs.",
  },
  {
    id: "debugger",
    name: "Root-Cause Debugger",
    harnessName: "DebuggingHarness",
    persona: "Staff Debugging Specialist",
    category: "engineering",
    mode: "act",
    summary: "Fault isolation, stack trace diagnosis, and minimal test-verified fixes.",
  },
  {
    id: "reviewer",
    name: "Principal Code Reviewer",
    harnessName: "CodeReviewerHarness",
    persona: "Independent Diff Reviewer",
    category: "engineering",
    mode: "ask",
    summary: "Diff-focused correctness, edge-case, and test coverage inspection.",
  },
  {
    id: "explorer",
    name: "Repo & Symbol Explorer",
    harnessName: "RepositoryAnalystHarness",
    persona: "Fast Read-Only Analyst",
    category: "engineering",
    mode: "ask",
    summary: "Maps module structure, exported symbols, and dependencies across workspaces.",
  },
]);
