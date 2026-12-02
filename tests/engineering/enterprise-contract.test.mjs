/*
=============================================================================
COMPONENT:    Enterprise Dependency and Fingerprint Regressions
FILE:         tests/engineering/enterprise-contract.test.mjs
VERSION:      1.1.0
AUTHOR:       Generic.Sidebar Team
LAST UPDATED: 2026-12-02
ENVIRONMENT:  Node.js built-in test runner
OVERVIEW:     Reproduce missing canvas dependencies and stale delivery artifacts.
ARCHITECTURE: Synthetic filesystem fixtures; existing ZIP dependency; no tenant.
FEATURES:     Dependency resolution, byte fingerprints, containment, diagnostics.
PREREQUISITES: npm ci --ignore-scripts at repository root.
SECURITY MODEL: No network, credentials, or deployment.
KNOWN LIMITATIONS: Source and bundle verification is not native SSO acceptance.
TEST CASES:   Missing/legacy canvas, static embed, drift, tampered hashes, paths.
CHANGELOG:    v1.1.0 2026-12-02 H011-R2 Core edges and executable attribute cases.
              v1.0.0 2026-12-02 H011 regression-first enterprise verification.
NON-NEGOTIABLES: Never present local checks as installed-environment acceptance.
=============================================================================
*/
import assert from "node:assert/strict";
import { Buffer } from "node:buffer";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";
import process from "node:process";
import { afterEach, test } from "node:test";
import AdmZip from "adm-zip";
import { fingerprint, verifyEnterpriseContract } from "../../scripts/engineering/enterprise-contract.mjs";

const temporary = [];
afterEach(() => {
  for (const directory of temporary.splice(0)) rmSync(directory, { recursive: true, force: true });
});

function fixture() {
  const root = mkdtempSync(join(tmpdir(), "h011-enterprise-"));
  temporary.push(root);
  const inventory = {
    version: "1.0.0", coreSolutionVersion: "1.0.0.12",
    resources: [
      { name: "picker.html", type: 1, source: "resources/picker.html" },
      { name: "sidebar_sso_canvas", type: 1, source: "resources/canvas.html" },
      { name: "sidebar_sso_bootstrap", type: 3, source: "resources/bootstrap.js" }
    ],
    schemaProvisioningSources: ["schema.ps1"]
  };
  const sources = {
    "web resources/sidebar_sidebar.js": "const SSO_FAILURE_RESOURCE = 'sidebar_sso_canvas';",
    "web resources/sidebar_sidebar.html": "<html>Core without required enterprise packaging</html>",
    "resources/picker.html": "<script defer src='sidebar_sso_bootstrap'></script><script>var CANVAS_URL = 'sidebar_sso_canvas';</script>",
    "resources/canvas.html": "<html>SSO canvas</html>\r\n",
    "resources/bootstrap.js": "const enabled = true;\n",
    "schema.ps1": "# Never executed\n"
  };
  for (const [file, content] of Object.entries(sources)) {
    mkdirSync(dirname(join(root, file)), { recursive: true });
    writeFileSync(join(root, file), content);
  }
  function bundle(transform = () => {}) {
    const archive = new AdmZip();
    const files = [
      ...inventory.resources.map(resource => ({
        Entry: `WebResources/${resource.name}`, Source: resource.source, Type: resource.type
      })),
      ...inventory.schemaProvisioningSources.map(source => ({
        Entry: `schema/${source}`, Source: source, Type: null
      }))
    ];
    for (const file of files) {
      const content = readFileSync(join(root, file.Source), "utf8").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
      archive.addFile(file.Entry, Buffer.from(content));
      file.Sha256 = fingerprint(Buffer.from(content));
    }
    const metadata = {
      format: "GenericSidebar.OptionalResourceDelivery", version: inventory.version,
      requiresCoreVersion: inventory.coreSolutionVersion, isDataverseSolution: false, files
    };
    transform(archive, metadata);
    archive.addFile("deployment-inventory.json", Buffer.from(JSON.stringify(metadata)));
    const path = join(root, "delivery.zip");
    archive.writeZip(path);
    return path;
  }
  return { root, inventory, bundle };
}

test("resolves single-quoted scripts and a dynamic canvas; verifies canonical bundle bytes", () => {
  const { root, inventory, bundle } = fixture();
  const report = verifyEnterpriseContract(root, inventory, bundle());
  assert.equal(report.resources.length, 3);
  assert.equal(report.nativeAcceptance, "not-run");
  assert.equal(report.bundleVerified, true);
});

test("rejects a canvas removed from the manifest even when all remaining sources exist", () => {
  const { root, inventory } = fixture();
  inventory.resources.splice(1, 1);
  assert.throws(() => verifyEnterpriseContract(root, inventory), /Unmapped.*sidebar_sso_canvas/);
});

test("rejects a missing script referenced with valid unquoted HTML syntax", () => {
  const { root, inventory } = fixture();
  writeFileSync(join(root, "resources/picker.html"), "<script defer src=missing_bootstrap></script>");
  assert.throws(() => verifyEnterpriseContract(root, inventory), /Unmapped.*missing_bootstrap/);
});

test("does not mistake data-src for the executable script src attribute", () => {
  const { root, inventory } = fixture();
  writeFileSync(join(root, "resources/picker.html"),
    '<script defer src="missing_bootstrap" data-src="picker.html"></script>');
  assert.throws(() => verifyEnterpriseContract(root, inventory), /Unmapped.*missing_bootstrap/);
});

test("checks the canvas argument when handlePaneNavigation includes an agent override", () => {
  const { root, inventory } = fixture();
  writeFileSync(join(root, "resources/picker.html"),
    "handlePaneNavigation(configId, pane, 'rwmcs_vzcopilotcanvas', agent);");
  assert.throws(() => verifyEnterpriseContract(root, inventory), /Unmapped.*rwmcs_vzcopilotcanvas/);
});

test("checks Core consumers even when renamed optional bundle entries are self-consistent", () => {
  const { root, inventory, bundle } = fixture();
  inventory.resources[1].name = "renamed_canvas";
  writeFileSync(join(root, "resources/picker.html"), "<html>Picker</html>");
  assert.throws(() => verifyEnterpriseContract(root, inventory, bundle()), /Unmapped.*sidebar_sso_canvas/);
});

test("rejects the downstream legacy canvas instead of treating a static embed as SSO proof", () => {
  const { root, inventory } = fixture();
  writeFileSync(join(root, "resources/picker.html"), "var CANVAS_URL = '/WebResources/rwmcs_vzcopilotcanvas';");
  assert.throws(() => verifyEnterpriseContract(root, inventory), /rwmcs_vzcopilotcanvas/);
});

test("permits static HTTPS embedding without requiring optional SSO resources", () => {
  const { root, inventory } = fixture();
  inventory.resources = [inventory.resources[0]];
  writeFileSync(join(root, "web resources/sidebar_sidebar.js"), "// Core with no optional references");
  writeFileSync(join(root, "resources/picker.html"), "<iframe src='https://example.test/static'></iframe>");
  assert.equal(verifyEnterpriseContract(root, inventory).resources.length, 1);
});

test("rejects stale delivered content even if its self-reported hash is updated", () => {
  const { root, inventory, bundle } = fixture();
  const path = bundle((archive, metadata) => {
    const stale = Buffer.from("<html>outdated but self-consistent</html>");
    archive.updateFile("WebResources/sidebar_sso_canvas", stale);
    metadata.files[1].Sha256 = fingerprint(stale);
  });
  assert.throws(() => verifyEnterpriseContract(root, inventory, path), /content mismatch.*sidebar_sso_canvas/);
});

test("rejects a forged inventory hash even when delivered bytes match source", () => {
  const { root, inventory, bundle } = fixture();
  assert.throws(() => verifyEnterpriseContract(root, inventory,
    bundle((_archive, metadata) => { metadata.files[1].Sha256 = "0".repeat(64); })), /hash mismatch/);
});

test("rejects missing bundle entries and wrong resource types", () => {
  const { root, inventory, bundle } = fixture();
  assert.throws(() => verifyEnterpriseContract(root, inventory,
    bundle(archive => archive.deleteFile("WebResources/sidebar_sso_canvas"))), /entries/);
  assert.throws(() => verifyEnterpriseContract(root, inventory,
    bundle((_archive, metadata) => { metadata.files[1].Type = 3; })), /metadata mismatch/);
});

test("rejects duplicate logical names case-insensitively", () => {
  const { root, inventory } = fixture();
  inventory.resources[1].name = "PICKER.HTML";
  assert.throws(() => verifyEnterpriseContract(root, inventory), /Duplicate/);
});

test("rejects source paths outside the repository", () => {
  const { root, inventory } = fixture();
  inventory.resources[0].source = "../outside.html";
  assert.throws(() => verifyEnterpriseContract(root, inventory), /outside|out-of-scope/);
});

test("verifies the actual H004 delivery bundle without claiming installed-resource acceptance", () => {
  const root = resolve(import.meta.dirname, "../..");
  const inventory = JSON.parse(readFileSync(join(root, "config/enterprise-resources.json")));
  const report = verifyEnterpriseContract(root, inventory, join(root, "GenericSidebarEnterpriseResources_1_0_0.zip"));
  assert.equal(report.resources.length, 6);
  assert.equal(report.bundleVerified, true);
  assert.equal(report.nativeAcceptance, "not-run");
});

test("emits the preview read-only mobile envelope without claiming a lease or native acceptance", () => {
  const root = resolve(import.meta.dirname, "../..");
  const result = spawnSync(process.execPath, ["scripts/engineering/preflight.mjs", "mobile-status"], {
    cwd: root, encoding: "utf8"
  });
  assert.equal(result.status, 0, result.stderr);
  const status = JSON.parse(result.stdout);
  assert.deepEqual(Object.keys(status).sort(), [
    "collected_at", "control_enabled", "mode", "observations", "review",
    "schema_version", "unavailable", "workstreams"
  ]);
  assert.equal(status.control_enabled, false);
  assert.equal(status.workstreams[0].status, "unknown");
  assert.equal(status.workstreams[0].executor, "");
  assert.match(status.observations.find(item => item.key === "validation").detail, /native checks not run/);
  assert.doesNotMatch(result.stdout, /bearer\s|access_token|client_secret|\.crm\d*\.dynamics\.com/i);
});
