import path from "node:path";
import { detectProject } from "../utils/detect.js";
import { writeAlways, pathExists } from "../utils/fs.js";
import { log, color } from "../utils/log.js";
import { currentTaskMd, taskPromptMd } from "../templates.js";

export async function runDo(cwd: string, title: string): Promise<void> {
  const trimmed = title.trim();
  if (!trimmed) {
    log.err('task title is required: ai do "your task title"');
    process.exitCode = 1;
    return;
  }

  const aiRoot = path.join(cwd, ".ai");
  if (!(await pathExists(aiRoot))) {
    log.err(".ai/ does not exist. Run `ai` first to scaffold it.");
    process.exitCode = 1;
    return;
  }

  const info = await detectProject(cwd);
  const ctx = { title: trimmed, info };

  log.heading(`Starting task: ${color.bold(trimmed)}`);

  await writeAlways(
    path.join(aiRoot, "context/current-task.md"),
    currentTaskMd(ctx),
    ".ai/context/current-task.md",
  );
  await writeAlways(
    path.join(aiRoot, "prompts/task-prompt.md"),
    taskPromptMd(ctx),
    ".ai/prompts/task-prompt.md",
  );

  log.heading("Next steps");
  log.plain(`  1. Open ${color.cyan(".ai/prompts/task-prompt.md")} and fill in FILES_ALLOWED.`);
  log.plain(`  2. Hand the prompt to your AI assistant.`);
  log.plain(`  3. Run ${color.cyan("ai check")} before merging.`);
}
