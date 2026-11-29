import { existsSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

export function parseEnvFile(content: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx <= 0) continue;
    const key = trimmed.slice(0, idx).trim();
    let val = trimmed.slice(idx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key) {
      result[key] = val;
    }
  }
  return result;
}

export function loadWorkspaceAndUserEnv(workspaceRoot?: string): Record<string, string> {
  const loaded: Record<string, string> = {};
  const candidates: string[] = [];

  if (workspaceRoot) {
    candidates.push(join(workspaceRoot, ".env"));
    candidates.push(join(workspaceRoot, ".env.local"));
  }
  candidates.push(join(process.cwd(), ".env"));
  candidates.push(join(homedir(), ".terminus", ".env"));
  candidates.push(join(homedir(), ".terminus", "credentials"));

  for (const candidate of candidates) {
    try {
      if (existsSync(candidate)) {
        const parsed = parseEnvFile(readFileSync(candidate, "utf8"));
        for (const [k, v] of Object.entries(parsed)) {
          if (!loaded[k]) loaded[k] = v;
          if (!process.env[k]) {
            process.env[k] = v;
          }
        }
      }
    } catch {}
  }

  return loaded;
}
