import { promises as fs } from "node:fs";
import path from "node:path";
import { log } from "./log.js";

export async function pathExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

export async function ensureDir(dir: string): Promise<void> {
  await fs.mkdir(dir, { recursive: true });
}

/**
 * Write a file only if it doesn't already exist.
 * Returns true if written, false if skipped.
 */
export async function writeIfMissing(
  filePath: string,
  contents: string,
  relLabel: string,
): Promise<boolean> {
  if (await pathExists(filePath)) {
    log.skip(relLabel);
    return false;
  }
  await ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, contents, "utf8");
  log.ok(`created ${relLabel}`);
  return true;
}

export async function writeAlways(
  filePath: string,
  contents: string,
  relLabel: string,
): Promise<void> {
  await ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, contents, "utf8");
  log.ok(`wrote ${relLabel}`);
}
