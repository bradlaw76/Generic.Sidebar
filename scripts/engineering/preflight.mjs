/*
=============================================================================
COMPONENT:    Repository Engineering Preflight
FILE:         scripts/engineering/preflight.mjs
VERSION:      1.1.0
AUTHOR:       Generic.Sidebar Team
LAST UPDATED: 2026-12-02
ENVIRONMENT:  Node.js 22+ | Git | PowerShell 7
OVERVIEW:     Execute bounded local gates and emit sanitized read-only evidence.
ARCHITECTURE: Existing runtime/package validators; pinned framework contracts.
FEATURES:     Exact Git identity, enterprise fingerprints, no tenant dependency.
PREREQUISITES: npm ci --ignore-scripts; npm --prefix tests ci --ignore-scripts.
SECURITY MODEL: Fixed local commands, inherited identity; no auth token reads.
KNOWN LIMITATIONS: Not a wizard installation or Dynamics acceptance runner.
TEST CASES:   Node engineering tests plus existing Core and SSO suites.
CHANGELOG:    v1.1.0 2026-12-02 H011-R2 include every engineering regression.
              v1.0.1 2026-12-02 Bound commands and budget cold PowerShell tests.
              v1.0.0 2026-12-02 H011 reproducible acceptance entrypoint.
NON-NEGOTIABLES: Stop on first failure; never retry unchanged failures.
=============================================================================
*/
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { verifyEnterpriseContract } from "./enterprise-contract.mjs";

const root = resolve(fileURLToPath(new URL("../..", import.meta.url)));
const lock = JSON.parse(readFileSync(resolve(root, "config/engineering-frameworks.json"), "utf8"));
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
const action = process.argv[2] ?? "check";
if (!["check", "status", "mobile-status"].includes(action) || process.argv.length > 3) {
  throw new Error("Usage: node scripts/engineering/preflight.mjs [check|status|mobile-status]");
}
const remote = git("remote", "get-url", "origin");
if (!/^(?:https:\/\/github\.com\/|git@github\.com:)bradlaw76\/Generic\.Sidebar(?:\.git)?$/.test(remote)) {
  throw new Error("Repository identity mismatch. No checks executed.");
}
for (const skill of lock.skillBlobs) {
  const blob = execFileSync("git", ["hash-object", "--stdin"], {
    cwd: root, encoding: "utf8",
    input: readFileSync(resolve(root, skill.path), "utf8").replace(/\r\n/g, "\n")
  }).trim();
  if (blob !== skill.gitBlob) {
    throw new Error(`Pinned skill/license bytes changed: ${skill.path}. Review and repin intentionally.`);
  }
}
const commit = git("rev-parse", "HEAD");
const branch = git("branch", "--show-current") || null;
if (!/^[a-f0-9]{40}$/.test(commit) || (branch !== null && !/^[A-Za-z0-9_./-]+$/.test(branch))) {
  throw new Error("A valid repository branch and exact commit are required.");
}
const inventory = JSON.parse(readFileSync(resolve(root, "config/enterprise-resources.json"), "utf8"));
const contract = verifyEnterpriseContract(root, inventory, resolve(root, "GenericSidebarEnterpriseResources_1_0_0.zip"));
const report = {
  schemaVersion: 1,
  generatedAt: new Date().toISOString(),
  hNumber: "H011-GSB",
  repository: lock.repository,
  branch,
  detached: branch === null,
  commit,
  dirty: Boolean(git("status", "--porcelain")),
  workstream: "engineering-framework-adoption",
  ownershipAuthority: "https://github.com/bradlaw76/Generic.Sidebar/issues/21",
  owner: "copilot-sdk-h011",
  ownershipClaim: "https://github.com/bradlaw76/Generic.Sidebar/issues/21#issuecomment-7352684995",
  leaseObserved: false,
  latestCheckpoint: commit,
  checkpointMeaning: "Git HEAD only; not a claim of backed-up or native-accepted state.",
  pullRequest: lock.pullRequest ?? null,
  phase: action === "check" ? "local-validation" : "read-only-status",
  dependencies: [{ hNumber: "H004-GSB", pullRequest: 25, revision: lock.baseline }],
  validation: { enterprise: contract, core: "not-run", sso: "not-run", engineering: "not-run" },
  skillPinsVerified: true,
  blockers: ["native-dynamics-acceptance", "framework-prerelease-not-production-certified"],
  requiredOwnerApprovals: ["tenant-changes", "merge", "release"],
  nextAuthorizedAction: "review-repository-evidence",
  remoteControlEnabled: false
};
if (action === "check") {
  const run = (executable, args, cwd = root) => execFileSync(executable, args, {
    cwd, stdio: "inherit", timeout: 180_000
  });
  const engineeringTests = readdirSync(resolve(root, "tests/engineering"))
    .filter(name => name.endsWith(".test.mjs")).sort()
    .map(name => resolve(root, "tests/engineering", name));
  if (!engineeringTests.length) throw new Error("No engineering regression tests found.");
  run(process.execPath, ["--test", ...engineeringTests]);
  report.validation.engineering = "passed";
  run(process.execPath, ["scripts/validate-runtime.mjs"]);
  // Package integration cases start cold PowerShell processes on hosted runners.
  run(process.execPath, ["node_modules/vitest/vitest.mjs", "run", "--testTimeout", "15000"]);
  report.validation.core = "passed";
  run(process.execPath, [resolve(root, "tests/node_modules/eslint/bin/eslint.js"), "."], resolve(root, "tests"));
  run(process.execPath, [resolve(root, "tests/node_modules/vitest/vitest.mjs"), "run"], resolve(root, "tests"));
  report.validation.sso = "passed";
  run("pwsh", ["-NoProfile", "-File", "scripts/verify-core-package.ps1"]);
  report.nextAuthorizedAction = "publish-reviewed-checkpoint";
}
const output = action === "mobile-status" ? {
  schema_version: "1.0",
  mode: "local-snapshot",
  collected_at: report.generatedAt,
  unavailable: false,
  workstreams: [{
    id: report.hNumber,
    title: report.workstream,
    status: "unknown",
    reason: "Historical claim linked; no current upstream execution lease observed.",
    owner: report.owner,
    executor: ""
  }],
  observations: [
    ["source", `${branch ?? "detached"} @ ${commit}`],
    ["pull-request", report.pullRequest ? `https://github.com/${lock.repository}/pull/${report.pullRequest}` : "not-published"],
    ["phase", report.phase],
    ["checkpoint", report.latestCheckpoint],
    ["validation", "Enterprise source/bundle verified; Core, SSO and native checks not run by this status command."],
    ["dependencies", "H004-GSB / PR 25"],
    ["blockers", report.blockers.join(", ")],
    ["approvals", report.requiredOwnerApprovals.join(", ")],
    ["next", report.nextAuthorizedAction]
  ].map(([key, detail]) => ({
    provider: "generic-sidebar-local", key, title: key, state: "observed", detail,
    observed_at: report.generatedAt, project: lock.repository, url: "", owner: "", executor: ""
  })),
  review: null,
  control_enabled: false
} : report;
console.log(JSON.stringify(output, null, 2));
