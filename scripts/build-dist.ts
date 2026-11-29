// Builds the publishable npm package: one bundled CLI file + manifest.
// Run: bun run dist
import {
  chmodSync,
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { VERSION } from "../apps/cli/src/version";

const root = join(import.meta.dir, "..");
const dist = join(root, "dist");
rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });

const result = await Bun.build({
  entrypoints: [join(root, "apps", "cli", "src", "main.ts")],
  target: "node",
  minify: true,
  sourcemap: "none",
  externals: ["bun:sqlite"],
});
if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}
const raw = await result.outputs[0].text();
const bundled = raw.startsWith("#!") ? raw.slice(raw.indexOf("\n") + 1) : raw;
const cliPath = join(dist, "terminus.js");
const workerBuild = await Bun.build({
  entrypoints: [join(root, "packages", "extension-host", "src", "worker-entry.ts")],
  target: "node",
  minify: true,
  sourcemap: "none",
});
if (!workerBuild.success) {
  for (const log of workerBuild.logs) console.error(log);
  process.exit(1);
}
writeFileSync(join(dist, "worker-entry.js"), await workerBuild.outputs[0].text());

const vscodeBuild = await Bun.build({
  entrypoints: [join(root, "apps", "vscode", "src", "extension.ts")],
  target: "node",
  minify: true,
  sourcemap: "none",
  externals: ["vscode"],
});
if (!vscodeBuild.success) {
  for (const log of vscodeBuild.logs) console.error(log);
  process.exit(1);
}
mkdirSync(join(root, "apps", "vscode", "dist"), { recursive: true });
writeFileSync(
  join(root, "apps", "vscode", "dist", "extension.js"),
  await vscodeBuild.outputs[0].text(),
);

writeFileSync(cliPath, `#!/usr/bin/env node\n${bundled}`);
chmodSync(cliPath, 0o755);

writeFileSync(
  join(dist, "package.json"),
  `${JSON.stringify(
    {
      name: "terminus-agent",
      version: VERSION,
      description:
        "Security-first autonomous coding agent & developer workspace: Staff UI/UX design, Principal Architecture, Red Team DAST, Blue Team Skeptic remediation, 26-rule OWASP SAST, SHA-256 Evidence Ledger, MCP connectors, and 8-provider BYOK routing.",
      license: "MIT",
      author: "Sairaj M. Nadaf",
      repository: { type: "git", url: "git+https://github.com/SairajMN/TERMINUS.git" },
      keywords: [
        "ai",
        "agent",
        "coding-agent",
        "red-team",
        "blue-team",
        "security",
        "mcp",
        "nemotron",
        "nebius",
        "cli",
      ],
      type: "module",
      bin: { terminus: "terminus.js" },
      engines: { node: ">=22.5" },
      os: ["darwin", "linux"],
      files: ["terminus.js", "worker-entry.js", "skills", "README.md", "LICENSE"],
    },
    null,
    2,
  )}\n`,
);
if (existsSync(join(root, "skills"))) {
  cpSync(join(root, "skills"), join(dist, "skills"), { recursive: true });
}
copyFileSync(join(root, "README.md"), join(dist, "README.md"));
copyFileSync(join(root, "LICENSE"), join(dist, "LICENSE"));
console.log(`dist built: terminus-agent@${VERSION}`);
