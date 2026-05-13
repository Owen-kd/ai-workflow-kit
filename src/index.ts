#!/usr/bin/env node
import { runInit } from "./commands/init.js";
import { runDo } from "./commands/do.js";
import { runCheck } from "./commands/check.js";
import { log } from "./utils/log.js";

const VERSION = "0.0.0";

function printHelp(): void {
  console.log(`ai-workflow-kit v${VERSION}

Usage:
  ai                     Scaffold the .ai workflow in the current project
  ai do "task title"     Start a new task (writes current-task.md + task-prompt.md)
  ai check               Verify .ai layout and warn about forbidden file changes
  ai --help              Show this help
  ai --version           Show version

(The long name \`ai-workflow-kit\` also works — \`ai\` is an alias.)
`);
}

async function main(): Promise<void> {
  const argv = process.argv.slice(2);
  const cwd = process.cwd();

  if (argv.includes("--help") || argv.includes("-h")) {
    printHelp();
    return;
  }
  if (argv.includes("--version") || argv.includes("-v")) {
    console.log(VERSION);
    return;
  }

  const [cmd, ...rest] = argv;

  try {
    switch (cmd) {
      case undefined:
        await runInit(cwd);
        break;
      case "init":
        await runInit(cwd);
        break;
      case "do": {
        const title = rest.join(" ");
        await runDo(cwd, title);
        break;
      }
      case "check":
        await runCheck(cwd);
        break;
      default:
        log.err(`unknown command: ${cmd}`);
        printHelp();
        process.exitCode = 1;
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log.err(msg);
    process.exitCode = 1;
  }
}

void main();
