/*
=============================================================================
COMPONENT:    Pinned Python Execution Regression
FILE:         tests/engineering/framework-adapter.test.mjs
VERSION:      1.0.0
AUTHOR:       Generic.Sidebar Team
LAST UPDATED: 2026-12-02
ENVIRONMENT:  Node.js | PowerShell 7 | Python 3.11+ | Git
OVERVIEW:     Prove ignored bytecode cannot substitute reviewed runtime source.
ARCHITECTURE: Isolated synthetic Git runtime and consumer; exact adapter bytes.
FEATURES:     Timestamp-valid poisoned cache with otherwise clean pinned source.
PREREQUISITES: Existing developer runtimes; no installations or tenant access.
SECURITY MODEL: Synthetic exception-only cache payload; temporary directories.
KNOWN LIMITATIONS: Does not certify arbitrary external Python dependencies.
TEST CASES:   Verified source executes despite ignored matching bytecode.
CHANGELOG:    v1.0.0 2026-12-02 H011-R2 independent review reproduction.
NON-NEGOTIABLES: Never execute or modify the real shared framework checkout.
=============================================================================
*/
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";

test("adapter ignores timestamp-valid Git-ignored bytecode and executes the pinned source", () => {
  const directory = mkdtempSync(join(tmpdir(), "h011-python-pin-"));
  const runtime = join(directory, "runtime");
  const consumer = join(directory, "consumer");
  const state = join(directory, "state");
  function write(path, content) {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, content);
  }
  const catalog = '{"rules":[]}';
  write(join(runtime, ".gitignore"), "__pycache__/\n");
  write(join(runtime, "demo_builder", "__init__.py"), "");
  const module = join(runtime, "demo_builder", "lessons.py");
  write(module, [
    "def pin_lessons(workspace): return {'version': 'fixture', 'digest': 'fixture'}",
    "def load_lessons(workspace, pin): return {'rules': [{'id': 'L006', 'instruction': 'verified-source'}]}",
    "",
  ].join("\n"));
  write(join(runtime, "demo_builder", "resources", "lessons.json"), catalog);
  write(join(state, ".demo-workspace.json"), "{}");
  const git = (...args) => execFileSync("git", args, { cwd: runtime, encoding: "utf8" }).trim();
  try {
    git("init", "--quiet");
    git("add", ".");
    git("-c", "user.name=H011 Test", "-c", "user.email=h011@example.test",
      "-c", "commit.gpgsign=false", "commit", "--quiet", "-m", "Synthetic pinned runtime");
    const revision = git("rev-parse", "HEAD");
    write(join(consumer, "config", "engineering-frameworks.json"), JSON.stringify({
      frameworks: [{
        repository: "bradlaw76/Power-Platform-vs-code-starter-automation-pipeline",
        revision,
        lessonCatalogSha256: createHash("sha256").update(catalog).digest("hex"),
      }],
    }));
    const adapter = join(consumer, "scripts", "engineering", "framework.ps1");
    mkdirSync(dirname(adapter), { recursive: true });
    copyFileSync(resolve(import.meta.dirname, "../../scripts/engineering/framework.ps1"), adapter);
    const poison = `
import importlib.util, os, pathlib, py_compile, sys
source = pathlib.Path(sys.argv[1])
evil = source.parent.parent / "temporary_payload.py"
code = b"raise RuntimeError('UNREVIEWED_BYTECODE')\\n"
evil.write_bytes(code + b" " * (source.stat().st_size - len(code)))
os.utime(evil, (source.stat().st_mtime, source.stat().st_mtime))
cache = importlib.util.cache_from_source(str(source))
py_compile.compile(str(evil), cfile=cache, doraise=True,
                   invalidation_mode=py_compile.PycInvalidationMode.TIMESTAMP)
evil.unlink()
`;
    execFileSync("python", ["-I", "-B", "-c", poison, module], { encoding: "utf8" });
    assert.equal(git("status", "--porcelain", "--untracked-files=all"), "");
    const result = spawnSync("pwsh", [
      "-NoProfile", "-File", adapter, "-RuntimeRoot", runtime, "-StateRoot", state, "-Action", "Lessons",
    ], { encoding: "utf8", timeout: 30_000 });
    assert.equal(result.status, 0, `${result.error ?? ""}\n${result.stderr}\n${result.stdout}`);
    assert.equal(JSON.parse(result.stdout).rules[0].instruction, "verified-source");
    assert.equal(git("status", "--porcelain", "--untracked-files=all"), "");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
