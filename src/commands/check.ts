import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { pathExists } from "../utils/fs.js";
import { log, color } from "../utils/log.js";

const execFileAsync = promisify(execFile);

const FORBIDDEN_PATTERNS: Array<{ label: string; test: (p: string) => boolean }> = [
  { label: ".env", test: (p) => p === ".env" || p.startsWith(".env.") },
  { label: "node_modules/**", test: (p) => p.startsWith("node_modules/") },
  { label: "dist/**", test: (p) => p.startsWith("dist/") },
  { label: "build/**", test: (p) => p.startsWith("build/") },
  { label: "package-lock.json", test: (p) => p === "package-lock.json" },
  { label: "pnpm-lock.yaml", test: (p) => p === "pnpm-lock.yaml" },
  { label: "yarn.lock", test: (p) => p === "yarn.lock" },
];

export async function runCheck(cwd: string): Promise<void> {
  log.heading("ai-workflow-kit check");

  let problems = 0;

  const aiRoot = path.join(cwd, ".ai");
  if (await pathExists(aiRoot)) {
    log.ok(".ai/ exists");
  } else {
    log.err(".ai/ missing — run `ai` to scaffold");
    problems++;
  }

  const currentTaskPath = path.join(aiRoot, "context/current-task.md");
  if (await pathExists(currentTaskPath)) {
    log.ok(".ai/context/current-task.md exists");
  } else {
    log.warn('.ai/context/current-task.md missing — run `ai do "..."`');
    problems++;
  }

  const changed = await gitChangedFiles(cwd);
  if (changed === null) {
    log.warn("git not available or not a git repo — skipping diff check");
  } else if (changed.length === 0) {
    log.ok("git working tree clean (no changed files)");
  } else {
    log.info(`changed files (${changed.length}):`);
    for (const f of changed) log.plain(`    ${color.gray(f)}`);

    const flagged: Array<{ file: string; pattern: string }> = [];
    for (const file of changed) {
      for (const rule of FORBIDDEN_PATTERNS) {
        if (rule.test(file)) {
          flagged.push({ file, pattern: rule.label });
          break;
        }
      }
    }
    if (flagged.length === 0) {
      log.ok("no forbidden files were modified");
    } else {
      log.heading("Forbidden files modified");
      for (const { file, pattern } of flagged) {
        log.warn(`${file}  ${color.gray(`(matches ${pattern})`)}`);
      }
      problems += flagged.length;
    }
  }

  log.heading("Summary");
  if (problems === 0) {
    log.ok("all checks passed");
  } else {
    log.warn(`${problems} issue${problems === 1 ? "" : "s"} found`);
    process.exitCode = 1;
  }
}

async function gitChangedFiles(cwd: string): Promise<string[] | null> {
  try {
    const { stdout: tracked } = await execFileAsync(
      "git",
      ["diff", "--name-only"],
      { cwd },
    );
    const { stdout: staged } = await execFileAsync(
      "git",
      ["diff", "--name-only", "--cached"],
      { cwd },
    );
    const { stdout: untracked } = await execFileAsync(
      "git",
      ["ls-files", "--others", "--exclude-standard"],
      { cwd },
    );
    const merged = new Set<string>();
    for (const block of [tracked, staged, untracked]) {
      for (const line of block.split("\n")) {
        const t = line.trim();
        if (t) merged.add(t);
      }
    }
    return Array.from(merged).sort();
  } catch {
    return null;
  }
}
