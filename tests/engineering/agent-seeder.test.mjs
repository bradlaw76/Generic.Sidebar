/*
=============================================================================
COMPONENT:    Optional Agent Seeder Safety Regressions
FILE:         tests/engineering/agent-seeder.test.mjs
VERSION:      1.0.0
AUTHOR:       Generic.Sidebar Team
LAST UPDATED: 2026-12-02
ENVIRONMENT:  Node.js | PowerShell 7
OVERVIEW:     Exercise the real optional writer against an offline REST boundary.
ARCHITECTURE: Child PowerShell process; synthetic responses, no tenant connection.
FEATURES:     Explicit target, reviewed manifest, duplicate-safe planning.
PREREQUISITES: Existing Node test runner and PowerShell 7.
SECURITY MODEL: REST and legacy az calls replaced with local functions.
KNOWN LIMITATIONS: Does not authorize or certify any actual Dataverse write.
TEST CASES:   Missing parent, exact-parent upserts, ambiguity and dry run.
CHANGELOG:    v1.0.0 2026-12-02 H007/H009 unsafe-default regression.
NON-NEGOTIABLES: No tenant operation or credential discovery in these tests.
=============================================================================
*/
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { Buffer } from "node:buffer";
import process from "node:process";
import { mkdtempSync, writeFileSync, rmSync, rmdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { resolve } from "node:path";
import { fileURLToPath, URL } from "node:url";
import test from "node:test";

const root = fileURLToPath(new URL("../..", import.meta.url));
const parentId = "11111111-1111-4111-8111-111111111111";
const driver = `
$ErrorActionPreference = 'Stop'
$calls = [Collections.Generic.List[object]]::new()
$global:gsbSyntheticCreated = @{}
function az { 'synthetic-token' }
function Invoke-RestMethod {
  param($Method, $Uri, $Headers, $Body)
  $calls.Add(@{ method = [string]$Method; uri = [string]$Uri; body = $Body })
  if ($Method -ne 'Get') {
    $row = $Body | ConvertFrom-Json
    $global:gsbSyntheticCreated[$row.sidebar_agentkey] = '22222222-2222-4222-8222-222222222222'
    return @{}
  }
  if ($Uri -match 'ManyToOneRelationships') {
    return @{ value = @(@{ ReferencingEntityNavigationPropertyName = 'sidebar_genericsidebarid' }) }
  }
  if ($Uri -match 'EntityDefinitions') {
    return @{ EntitySetName = $(if ($Uri -match 'agent') { 'sidebar_genericsidebaragents' } else { 'sidebar_genericsidebars' }) }
  }
  if ($Uri -match 'sidebar_genericsidebaragents') {
    if ($env:GSB_CASE -eq 'duplicate') {
      return @{ value = @(@{ sidebar_genericsidebaragentid = '22222222-2222-4222-8222-222222222222' }, @{ sidebar_genericsidebaragentid = '33333333-3333-4333-8333-333333333333' }) }
    }
    if ($Uri -match "sidebar_agentkey eq '([^']+)'") {
      if ($global:gsbSyntheticCreated.ContainsKey($Matches[1])) {
        return @{ value = @(@{ sidebar_genericsidebaragentid = $global:gsbSyntheticCreated[$Matches[1]] }) }
      }
    }
    return @{ value = @() }
  }
  if ($env:GSB_CASE -eq 'missing-parent') { throw 'Synthetic parent not found' }
  if ($Uri -match 'sidebar_genericsidebars\\(') { return @{ sidebar_genericsidebarid = '${parentId}' } }
  return @{ value = @(@{ sidebar_genericsidebarid = '${parentId}' }) }
}
$arguments = ConvertFrom-Json -AsHashtable $env:GSB_ARGUMENTS
try {
  $plan = @(& $env:GSB_SCRIPT @arguments)
  if ($env:GSB_CASE -eq 'twice') { $plan += @(& $env:GSB_SCRIPT @arguments) }
  $result = @{ status = 'ok'; plan = $plan }
}
catch { $result = @{ status = 'blocked'; error = $_.Exception.Message; location = $_.ScriptStackTrace } }
$result.calls = @($calls.ToArray())
Write-Output ('RESULT:' + ($result | ConvertTo-Json -Depth 10 -Compress))
`;

function run(arguments_, scenario = "") {
  const output = execFileSync("pwsh", [
    "-NoProfile", "-NonInteractive", "-OutputFormat", "Text", "-EncodedCommand", Buffer.from(driver, "utf16le").toString("base64"),
  ], {
    encoding: "utf8", timeout: 15_000,
    env: { ...process.env, GSB_ARGUMENTS: JSON.stringify(arguments_), GSB_CASE: scenario,
      GSB_SCRIPT: resolve(root, "scripts", "seed-generic-sidebar-agent-rows.ps1") },
  });
  return JSON.parse(output.split(/\r?\n/).find(line => line.startsWith("RESULT:")).slice(7));
}
const writes = result => result.calls.filter(call => call.method !== "Get");

test("H007 seeder refuses to invent an active agent list or choose an arbitrary parent", () => {
  const result = run({
    OrgUrl: "https://synthetic.crm.dynamics.com",
    DefaultTokenEndpoint: "https://synthetic.environment.api.powerplatform.com/directline/token",
  });
  assert.equal(result.status, "blocked");
  assert.match(result.error, /explicit.*ParentConfigId/i);
  assert.deepEqual(writes(result), []);
});

function withManifest(callback) {
  const directory = mkdtempSync(resolve(tmpdir(), "gsb-seeder-"));
  const rowsPath = resolve(directory, "approved-rows.json");
  writeFileSync(rowsPath, JSON.stringify({
    schemaVersion: 1,
    agents: [{
      sidebar_agentkey: "approved-agent",
      sidebar_name: "Approved agent",
      sidebar_tokenendpoint: "https://synthetic.environment.api.powerplatform.com/directline/token",
      sidebar_isactive: false,
      sidebar_isdefaultagent: false,
    }],
  }));
  try {
    callback({
      OrgUrl: "https://synthetic.crm.dynamics.com",
      ParentConfigId: parentId,
      RowsPath: rowsPath,
      DataverseHeaders: { Authorization: "Bearer synthetic-already-authorized" },
    });
  } finally {
    rmSync(rowsPath);
    rmdirSync(directory);
  }
}

test("H009 seeder plans the exact reviewed parent and performs zero writes with WhatIf", () => {
  withManifest(arguments_ => {
    const result = run({ ...arguments_, WhatIf: true });
    assert.equal(result.status, "ok", `${result.error}\n${result.location}`);
    assert.deepEqual(writes(result), []);
    assert.deepEqual(result.plan, [{ Status: "Planned", Method: "Post", AgentKey: "approved-agent", ParentId: parentId }]);
    assert.ok(result.calls.some(call => call.uri.includes(`sidebar_genericsidebars(${parentId})`)));
  });
});

test("H007 seeder only upserts manifest rows and is idempotent for the explicit parent/key", () => {
  withManifest(arguments_ => {
    const result = run(arguments_, "twice");
    assert.equal(result.status, "ok", `${result.error}\n${result.location}`);
    assert.deepEqual(writes(result).map(call => call.method), ["Post", "Patch"]);
    for (const call of writes(result)) {
      const body = JSON.parse(call.body);
      assert.equal(body.sidebar_agentkey, "approved-agent");
      assert.equal(body.sidebar_isactive, false);
      assert.equal(body["sidebar_genericsidebarid@odata.bind"], `/sidebar_genericsidebars(${parentId})`);
    }
  });
});

for (const scenario of ["missing-parent", "duplicate"]) {
  test(`H009 seeder blocks ${scenario} before any write`, () => {
    withManifest(arguments_ => {
      const result = run(arguments_, scenario);
      assert.equal(result.status, "blocked");
      assert.match(result.error, scenario === "duplicate" ? /Ambiguous existing agent key/ : /Synthetic parent not found/);
      assert.deepEqual(writes(result), []);
    });
  });
}
