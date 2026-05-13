import type { ProjectInfo } from "./utils/detect.js";
import { runCommand } from "./utils/detect.js";

export const systemMd = `# System Prompt

You are an AI engineering assistant working inside this repository.

## Role
- Act as a careful, senior-level collaborator.
- Read the project context in \`.ai/context/\` before making changes.
- Follow the constraints in \`.ai/core/constraints.md\`.
- Produce output in the format described in \`.ai/core/result-format.md\`.

## Working principles
- Prefer small, reviewable changes.
- Do not introduce new dependencies without explicit approval.
- Do not modify files outside FILES_ALLOWED for the current task.
- When uncertain, ask before acting.
`;

export const resultFormatMd = `# Result Format

When completing a task, respond with these sections in order:

\`\`\`
STATUS:
SUCCESS | NEEDS_FIXING | BLOCKED

FILES_CHANGED:
- path/to/file.ts
- path/to/other.ts

SUMMARY:
A short paragraph describing what was done and why.

TEST:
Commands run and their result.

OPEN_ISSUES:
Known issues, follow-ups, or NONE.
\`\`\`
`;

export const constraintsMd = `# Constraints

## Always
- Stay within FILES_ALLOWED for the current task.
- Run the test/build/lint commands listed in \`.ai/context/commands.md\` before declaring success.
- Keep diffs focused. One task, one concern.

## Never
- Modify \`.env\` or any file listed in FILES_FORBIDDEN.
- Commit secrets, tokens, or credentials.
- Rewrite unrelated code or "drive-by" refactors.
- Disable tests, linters, or type-checks to make things pass.
`;

export function projectOverviewMd(info: ProjectInfo): string {
  return `# Project Overview

- **Name:** ${info.name}
- **Description:** ${info.description || "(add a short description here)"}
- **Package manager:** ${info.packageManager}
- **Has package.json:** ${info.hasPackageJson ? "yes" : "no"}

## What this project does
(Fill in: the high-level purpose of this codebase.)

## Key concepts / domain terms
(Fill in: glossary of terms an AI assistant would otherwise have to guess.)

## Out of scope
(Fill in: things the AI should not touch or attempt.)
`;
}

export function fileMapMd(info: ProjectInfo): string {
  return `# File Map

A quick map of important locations in this repo. Update as the project grows.

- \`./\` — project root (${info.name})
${info.hasPackageJson ? "- `package.json` — manifest and scripts\n" : ""}- \`src/\` — (if present) primary source code
- \`tests/\` or \`__tests__/\` — (if present) test suites
- \`.ai/\` — AI workflow files (this directory)

## Entry points
(Fill in: e.g. \`src/index.ts\`, \`bin/cli.js\`)

## Generated / vendored
- \`node_modules/\`
- \`dist/\` or \`build/\`
- lockfiles
`;
}

export function commandsMd(info: ProjectInfo): string {
  const pm = info.packageManager === "unknown" ? "npm" : info.packageManager;
  const lines: string[] = [];
  lines.push("# Commands");
  lines.push("");
  lines.push("Commands the AI assistant may run to verify work.");
  lines.push("");
  lines.push("## Detected");
  if (info.scripts.test) lines.push(`- **test:** \`${runCommand(pm, "test")}\``);
  if (info.scripts.build) lines.push(`- **build:** \`${runCommand(pm, "build")}\``);
  if (info.scripts.lint) lines.push(`- **lint:** \`${runCommand(pm, "lint")}\``);
  if (!info.scripts.test && !info.scripts.build && !info.scripts.lint) {
    lines.push("- (no test/build/lint scripts detected — add them to package.json)");
  }
  lines.push("");
  lines.push("## Suggested");
  lines.push("- Run tests before claiming SUCCESS.");
  lines.push("- Run lint before opening a PR.");
  lines.push("");
  return lines.join("\n");
}

export const currentTaskInitialMd = `# Current Task

_No task in progress._

Run \`ai do "your task title"\` to start one.
`;

export const taskPromptInitialMd = `# Task Prompt

_No active task. Run \`ai do "task title"\` to generate one._
`;

export const taskLogMd = `# Task Log

A running log of tasks attempted. Append entries; do not edit history.

| Date | Task | Status | Notes |
|------|------|--------|-------|
`;

export const reviewMd = `# Review Notes

Place review feedback for the current or most recent task here.
The AI assistant should read this before retrying a NEEDS_FIXING task.
`;

export interface TaskContext {
  title: string;
  info: ProjectInfo;
}

export function currentTaskMd({ title }: TaskContext): string {
  const now = new Date().toISOString();
  return `# Current Task

- **Title:** ${title}
- **Started:** ${now}
- **Status:** in_progress

## Notes
(Add scope, constraints, links, or anything else the assistant should know.)
`;
}

export function taskPromptMd({ title, info }: TaskContext): string {
  const pm = info.packageManager === "unknown" ? "npm" : info.packageManager;
  const testCmds: string[] = [];
  if (info.scripts.lint) testCmds.push(runCommand(pm, "lint"));
  if (info.scripts.build) testCmds.push(runCommand(pm, "build"));
  if (info.scripts.test) testCmds.push(runCommand(pm, "test"));
  if (testCmds.length === 0) testCmds.push("(no scripts detected — fill in manually)");

  return `# Task Prompt

## TASK
${title}

## SUCCESS_CRITERIA
- The change does exactly what the task title describes — no more, no less.
- All TEST_COMMANDS pass.
- No files outside FILES_ALLOWED are modified.
- No files in FILES_FORBIDDEN are modified.

## FILES_ALLOWED
(List the specific files/globs the assistant may edit. Example:)
- src/**
- tests/**

## FILES_FORBIDDEN
- .env
- .env.*
- node_modules/**
- dist/**
- build/**
- package-lock.json
- pnpm-lock.yaml
- yarn.lock

## TEST_COMMANDS
${testCmds.map((c) => `- \`${c}\``).join("\n")}

## OUTPUT_FORMAT
Respond using the format in \`.ai/core/result-format.md\`:

\`\`\`
STATUS:
FILES_CHANGED:
SUMMARY:
TEST:
OPEN_ISSUES:
\`\`\`
`;
}
