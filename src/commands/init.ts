import path from "node:path";
import { detectProject } from "../utils/detect.js";
import { writeIfMissing } from "../utils/fs.js";
import { log, color } from "../utils/log.js";
import {
  systemMd,
  resultFormatMd,
  constraintsMd,
  projectOverviewMd,
  fileMapMd,
  commandsMd,
  currentTaskInitialMd,
  taskPromptInitialMd,
  taskLogMd,
  reviewMd,
} from "../templates.js";

export async function runInit(cwd: string): Promise<void> {
  const info = await detectProject(cwd);

  log.heading("ai-workflow-kit");
  log.info(`project: ${color.bold(info.name)}`);
  log.info(`package manager: ${info.packageManager}`);
  log.info(
    `detected scripts: ${
      [
        info.scripts.test && "test",
        info.scripts.build && "build",
        info.scripts.lint && "lint",
      ]
        .filter(Boolean)
        .join(", ") || "(none)"
    }`,
  );

  log.heading("Scaffolding .ai/");

  const aiRoot = path.join(cwd, ".ai");
  const files: Array<[string, string]> = [
    ["core/system.md", systemMd],
    ["core/result-format.md", resultFormatMd],
    ["core/constraints.md", constraintsMd],
    ["context/project-overview.md", projectOverviewMd(info)],
    ["context/file-map.md", fileMapMd(info)],
    ["context/commands.md", commandsMd(info)],
    ["context/current-task.md", currentTaskInitialMd],
    ["prompts/task-prompt.md", taskPromptInitialMd],
    ["logs/task-log.md", taskLogMd],
    ["logs/review.md", reviewMd],
  ];

  let created = 0;
  let skipped = 0;
  for (const [rel, content] of files) {
    const wrote = await writeIfMissing(path.join(aiRoot, rel), content, `.ai/${rel}`);
    if (wrote) created++;
    else skipped++;
  }

  log.heading("Summary");
  log.plain(`  ${color.green(String(created))} created, ${color.gray(String(skipped))} skipped`);
  log.plain("");
  log.plain(`Next: ${color.cyan('ai do "your task title"')}`);
}
