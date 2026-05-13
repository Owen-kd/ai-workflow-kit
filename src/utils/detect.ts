import { promises as fs } from "node:fs";
import path from "node:path";
import { pathExists } from "./fs.js";

export type PackageManager = "npm" | "pnpm" | "yarn" | "bun" | "unknown";

export interface ProjectInfo {
  root: string;
  hasPackageJson: boolean;
  name: string;
  description: string;
  packageManager: PackageManager;
  scripts: {
    test?: string;
    build?: string;
    lint?: string;
  };
}

interface PackageJsonShape {
  name?: unknown;
  description?: unknown;
  scripts?: Record<string, unknown>;
}

export async function detectProject(cwd: string): Promise<ProjectInfo> {
  const root = cwd;
  const pkgPath = path.join(root, "package.json");
  const hasPkg = await pathExists(pkgPath);

  let pkg: PackageJsonShape = {};
  if (hasPkg) {
    try {
      const raw = await fs.readFile(pkgPath, "utf8");
      pkg = JSON.parse(raw) as PackageJsonShape;
    } catch {
      pkg = {};
    }
  }

  const scripts = (pkg.scripts ?? {}) as Record<string, unknown>;
  const pickScript = (name: string): string | undefined =>
    typeof scripts[name] === "string" ? (scripts[name] as string) : undefined;

  return {
    root,
    hasPackageJson: hasPkg,
    name: typeof pkg.name === "string" ? pkg.name : path.basename(root),
    description: typeof pkg.description === "string" ? pkg.description : "",
    packageManager: await detectPackageManager(root),
    scripts: {
      test: pickScript("test"),
      build: pickScript("build"),
      lint: pickScript("lint"),
    },
  };
}

async function detectPackageManager(root: string): Promise<PackageManager> {
  if (await pathExists(path.join(root, "pnpm-lock.yaml"))) return "pnpm";
  if (await pathExists(path.join(root, "yarn.lock"))) return "yarn";
  if (await pathExists(path.join(root, "bun.lockb"))) return "bun";
  if (await pathExists(path.join(root, "package-lock.json"))) return "npm";
  return "unknown";
}

export function runCommand(pm: PackageManager, script: string): string {
  if (pm === "yarn") return `yarn ${script}`;
  if (pm === "pnpm") return `pnpm ${script}`;
  if (pm === "bun") return `bun run ${script}`;
  return `npm run ${script}`;
}
