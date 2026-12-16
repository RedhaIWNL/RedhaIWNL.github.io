import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const TARGETS = [
  "site",
  "README.md",
  "Makefile",
  ".github",
];
const SKIP_NAMES = new Set([".git", ".DS_Store", "node_modules"]);
const PLACEHOLDER =
  /\bTODO\b|\bFIXME\b|lorem ipsum|example\.com/i;

type Issue = { file: string; line: number; kind: string; text: string };

async function* walkFiles(directory: string): AsyncGenerator<string> {
  const entries = await readdir(directory, { withFileTypes: true });
  entries.sort((a, b) => a.name.localeCompare(b.name));
  for (const entry of entries) {
    if (SKIP_NAMES.has(entry.name)) continue;
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      yield* walkFiles(fullPath);
    } else if (entry.isFile()) {
      yield fullPath;
    }
  }
}

async function scanFile(file: string): Promise<Issue[]> {
  const buffer = await readFile(file);
  if (buffer.includes(0)) return [];

  const issues: Issue[] = [];
  const text = buffer.toString("utf8");
  const lines = text.split(/\r?\n/);
  const relative = path.relative(ROOT, file);

  lines.forEach((line, index) => {
    if (line.includes("\u2014") || /&mdash;/i.test(line)) {
      issues.push({ file: relative, line: index + 1, kind: "em dash", text: line.trim() });
    }
    if (PLACEHOLDER.test(line)) {
      issues.push({
        file: relative,
        line: index + 1,
        kind: "placeholder text",
        text: line.trim(),
      });
    }
  });

  return issues;
}

async function main(): Promise<void> {
  const issues: Issue[] = [];
  let scanned = 0;
  let missing = 0;

  for (const target of TARGETS) {
    const fullPath = path.join(ROOT, target);
    const info = await stat(fullPath).catch(() => null);
    if (!info) {
      console.error(`check: scan path missing: ${target}`);
      missing += 1;
      continue;
    }

    if (info.isDirectory()) {
      for await (const file of walkFiles(fullPath)) {
        scanned += 1;
        issues.push(...(await scanFile(file)));
      }
    } else if (info.isFile()) {
      scanned += 1;
      issues.push(...(await scanFile(fullPath)));
    }
  }

  if (issues.length > 0) {
    for (const issue of issues) {
      console.error(`check: ${issue.kind} in ${issue.file}:${issue.line}: ${issue.text}`);
    }
    console.error(`check: failed with ${issues.length} issue(s) in ${scanned} file(s)`);
    process.exit(1);
  }

  if (missing > 0) {
    console.error(`check: failed because ${missing} scan path(s) are missing`);
    process.exit(1);
  }

  console.log(`check: no em dashes or placeholder text in ${scanned} file(s)`);
}

try {
  await main();
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`check: ${message}`);
  process.exit(1);
}
