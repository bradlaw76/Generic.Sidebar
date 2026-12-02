/*
=============================================================================
COMPONENT:    Offline Resource Readback Regressions
FILE:         tests/engineering/resource-readback.test.mjs
VERSION:      1.0.0
AUTHOR:       Generic.Sidebar Team
LAST UPDATED: 2026-12-02
ENVIRONMENT:  Node.js built-in tests | Synthetic exported resource content
OVERVIEW:     Verify dependency evidence without contacting a tenant.
ARCHITECTURE: Pure verifier with independent literal fixture bytes.
FEATURES:     Environment binding, freshness, exact content and optional SSO.
PREREQUISITES: Node.js; no added packages.
SECURITY MODEL: Synthetic identity/content only; no secrets or tenant calls.
KNOWN LIMITATIONS: Offline evidence is not current permissions/native acceptance.
TEST CASES:   Wrong/stale environment, missing canonical canvas, content drift.
CHANGELOG:    v1.0.0 2026-12-02 H011-R2/H009 offline evidence seam.
NON-NEGOTIABLES: Never accept a legacy alias as the canonical dependency.
=============================================================================
*/
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { test } from "node:test";
import { resolve, join } from "node:path";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import process from "node:process";
import { requiredResources, verifyResourceReadback } from "../../scripts/engineering/resource-readback.mjs";

const now = Date.parse("2026-12-02T18:00:00Z");
const expectedEnvironment = { id: "11111111-1111-4111-8111-111111111111", name: "Synthetic sandbox" };
const core = { name: "sidebar_sidebar.html", type: 1, bytes: Buffer.from("<html>Core</html>\n") };
const canvas = { name: "sidebar_sso_canvas", type: 1, bytes: Buffer.from("<html>Canonical canvas</html>\n") };
function snapshot(resources = [core, canvas]) {
  return {
    schemaVersion: 1, environment: { ...expectedEnvironment },
    observedAt: "2026-12-02T17:59:00Z",
    resources: resources.map(resource => ({
      name: resource.name, webresourcetype: resource.type, content: resource.bytes.toString("base64"),
    })),
  };
}

test("offline H009 rejects a missing canonical canvas even when the obsolete alias exists", () => {
  const input = snapshot([core, { ...canvas, name: "rwmcs_vzcopilotcanvas" }]);
  assert.throws(() => verifyResourceReadback(input, [core, canvas], expectedEnvironment, now),
    /Missing required resource: sidebar_sso_canvas/);
});

test("offline H009 rejects stale canvas content instead of trusting a matching logical name", () => {
  const input = snapshot();
  input.resources[1].content = Buffer.from("var CANVAS_URL = 'rwmcs_vzcopilotcanvas';").toString("base64");
  assert.throws(() => verifyResourceReadback(input, [core, canvas], expectedEnvironment, now),
    /Content mismatch: sidebar_sso_canvas/);
});

test("offline H009 binds freshness and environment rather than using a successful export from elsewhere", () => {
  const foreign = snapshot();
  foreign.environment.id = "22222222-2222-4222-8222-222222222222";
  assert.throws(() => verifyResourceReadback(foreign, [core], expectedEnvironment, now), /environment mismatch/);
  for (const observedAt of ["2026-12-01T18:00:00Z", "2026-12-02T18:01:00Z", "not-a-date"]) {
    assert.throws(() => verifyResourceReadback({ ...snapshot(), observedAt }, [core], expectedEnvironment, now),
      /preceding hour/);
  }
});

test("offline H009 rejects ambiguous identity, wrong types and malformed exported bytes", () => {
  const duplicate = snapshot();
  duplicate.resources.push({ ...duplicate.resources[0], name: core.name.toUpperCase() });
  assert.throws(() => verifyResourceReadback(duplicate, [core], expectedEnvironment, now), /Duplicate resource/);
  const wrongType = snapshot();
  wrongType.resources[0].webresourcetype = 3;
  assert.throws(() => verifyResourceReadback(wrongType, [core], expectedEnvironment, now), /type mismatch/);
  const malformed = snapshot();
  malformed.resources[0].content = "not base64!!";
  assert.throws(() => verifyResourceReadback(malformed, [core], expectedEnvironment, now), /Invalid base64/);
  assert.throws(() => verifyResourceReadback(snapshot(), [], expectedEnvironment, now), /plan is empty/);
});

test("offline H009 canonicalizes text line endings but compares binary resources byte-for-byte", () => {
  const image = { name: "sidebar_logo", type: 5, bytes: Buffer.from([0, 13, 10, 255]) };
  const input = snapshot([core, image]);
  input.resources[0].content = Buffer.from("\uFEFF<html>Core</html>\r\n").toString("base64");
  const report = verifyResourceReadback(input, [core, image], expectedEnvironment, now);
  assert.equal(report.resources.length, 2);
  assert.equal(report.provenance, "caller-supplied-unverified");
  assert.equal(report.nativeAcceptance, "not-run");
  assert.doesNotMatch(JSON.stringify(report), /11111111|Synthetic sandbox|content/);
  input.resources[1].content = Buffer.from([0, 10, 255]).toString("base64");
  assert.throws(() => verifyResourceReadback(input, [core, image], expectedEnvironment, now), /Content mismatch/);
});

test("Core readback needs no enterprise installation; enterprise mode requires the canonical optional resources", () => {
  const root = resolve(import.meta.dirname, "../..");
  const coreOnly = requiredResources(root, "core");
  const readback = snapshot(coreOnly);
  assert.equal(verifyResourceReadback(readback, coreOnly, expectedEnvironment, now).nativeAcceptance, "not-run");
  assert.throws(() => verifyResourceReadback(readback, requiredResources(root, "enterprise"), expectedEnvironment, now),
    /Missing required resource: sidebar_sso_/);
});

test("offline CLI reports byte-comparison scope, rejects missing enterprise content and redacts malformed JSON", () => {
  const root = resolve(import.meta.dirname, "../..");
  const directory = mkdtempSync(join(tmpdir(), "h011-readback-cli-"));
  const file = join(directory, "readback.json");
  const cli = mode => spawnSync(process.execPath, [
    "scripts/engineering/resource-readback.mjs", file, mode, expectedEnvironment.id, expectedEnvironment.name,
  ], { cwd: root, encoding: "utf8", timeout: 15_000 });
  try {
    const input = snapshot(requiredResources(root, "core"));
    input.observedAt = new Date().toISOString();
    writeFileSync(file, JSON.stringify(input));
    const result = cli("core");
    assert.equal(result.status, 0, result.stderr);
    assert.equal(JSON.parse(result.stdout).evidence, "offline-only");
    const enterprise = cli("enterprise");
    assert.notEqual(enterprise.status, 0);
    assert.match(enterprise.stderr, /Missing required resource/);
    writeFileSync(file, '{"sensitive-fixture-marker":bad-input}');
    const malformed = cli("core");
    assert.notEqual(malformed.status, 0);
    assert.match(malformed.stderr, /not valid JSON/);
    assert.doesNotMatch(malformed.stderr, /sensitive-fixture-marker/);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
