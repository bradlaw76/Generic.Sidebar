/*
=============================================================================
COMPONENT:    Enterprise Dependency and Delivery Contract
FILE:         scripts/engineering/enterprise-contract.mjs
VERSION:      1.1.0
AUTHOR:       Generic.Sidebar Team
LAST UPDATED: 2026-12-02
ENVIRONMENT:  Node.js
OVERVIEW:     Reject missing optional dependencies and stale delivery bytes.
ARCHITECTURE: Existing H004 inventory and ZIP; canonical UTF-8/LF comparison.
FEATURES:     Local reference checks, containment, metadata and SHA-256 checks.
PREREQUISITES: Existing adm-zip dependency; no additional packages.
SECURITY MODEL: Read-only local files; no schema execution or tenant access.
KNOWN LIMITATIONS: Literal reference forms only; no live SSO certification.
TEST CASES:   tests/engineering/enterprise-contract.test.mjs
CHANGELOG:    v1.1.0 2026-12-02 H011-R2 inspect Core consumers and real attributes.
              v1.0.0 2026-12-02 H011 fail-closed enterprise contract.
NON-NEGOTIABLES: Never execute schema sources or trust a bundle's own hashes.
=============================================================================
*/
import { createHash } from "node:crypto";
import { Buffer } from "node:buffer";
import { readFileSync, realpathSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";
import AdmZip from "adm-zip";
import { JSDOM } from "jsdom";

export function fingerprint(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

export function canonicalTextBytes(content) {
  return Buffer.from(content.toString("utf8").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n"));
}

function sourceBytes(root, source) {
  if (typeof source !== "string" || isAbsolute(source) || source.includes("\\")) {
    throw new Error(`Invalid inventory source: ${source}`);
  }
  const path = resolve(root, source);
  const offset = relative(root, path);
  if (offset === ".." || offset.startsWith(`..${sep}`) || isAbsolute(offset)) {
    throw new Error(`Source outside repository: ${source}`);
  }
  const actual = relative(realpathSync(root), realpathSync(path));
  if (actual === ".." || actual.startsWith(`..${sep}`) || isAbsolute(actual)) {
    throw new Error(`Resolved source outside repository: ${source}`);
  }
  return canonicalTextBytes(readFileSync(path));
}

function localReferences(content, { html = false, core = false } = {}) {
  const references = [];
  if (html) {
    const dom = new JSDOM(content);
    for (const script of dom.window.document.querySelectorAll("script[src]")) {
      const source = script.getAttribute("src");
      if (!/^https:\/\//i.test(source)) references.push(source);
    }
    dom.window.close();
  }
  for (const match of content.matchAll(/\b(?:CANVAS_URL|SSO_FAILURE_RESOURCE)\s*=\s*["']([^"']+)["']/g)) {
    references.push(match[1]);
  }
  for (const match of content.matchAll(/\bhandlePaneNavigation\s*\(\s*[^,]*,\s*[^,]*,\s*["']([^"']+)["']/g)) {
    references.push(match[1]);
  }
  for (const match of content.matchAll(/\bloadScript\s*\(\s*["']([^"']+)["']/g)) references.push(match[1]);
  if (core) {
    for (const match of content.matchAll(/\/WebResources\/([A-Za-z0-9_.-]+)/g)) references.push(match[1]);
  }
  return references.map(reference => reference.replace(/^\/WebResources\//i, "").split(/[?#]/)[0]);
}

export function verifyEnterpriseContract(root, inventory, bundlePath) {
  if (!Array.isArray(inventory.resources) || !inventory.resources.length ||
      !Array.isArray(inventory.schemaProvisioningSources)) {
    throw new Error("Invalid enterprise inventory.");
  }
  const names = new Set();
  const files = inventory.resources.map(resource => {
    if (!/^[A-Za-z0-9_.-]+$/.test(resource.name) || ![1, 3].includes(resource.type)) {
      throw new Error(`Invalid resource name or type: ${resource.name}`);
    }
    const key = resource.name.toLowerCase();
    if (names.has(key)) throw new Error(`Duplicate resource name: ${resource.name}`);
    names.add(key);
    return {
      Entry: `WebResources/${resource.name}`, Source: resource.source, Type: resource.type,
      bytes: sourceBytes(root, resource.source)
    };
  });
  const consumers = [
    ...files,
    ...["web resources/sidebar_sidebar.js", "web resources/sidebar_sidebar.html"].map(source => ({
      Source: source, Type: source.endsWith(".html") ? 1 : 3, bytes: sourceBytes(root, source), core: true
    }))
  ];
  for (const file of consumers) {
    for (const reference of localReferences(file.bytes.toString("utf8"), { html: file.Type === 1, core: file.core })) {
      if (!names.has(reference.toLowerCase())) {
        throw new Error(`Unmapped enterprise dependency ${reference} in ${file.Source}`);
      }
    }
  }
  for (const source of inventory.schemaProvisioningSources) {
    files.push({ Entry: `schema/${source}`, Source: source, Type: null, bytes: sourceBytes(root, source) });
  }
  const entries = files.map(file => file.Entry);
  if (new Set(entries.map(entry => entry.toLowerCase())).size !== files.length) {
    throw new Error("Duplicate delivery entries.");
  }
  if (bundlePath) {
    const archive = new AdmZip(bundlePath);
    const actual = archive.getEntries().map(entry => entry.entryName).sort();
    const expected = [...entries, "deployment-inventory.json"].sort();
    if (JSON.stringify(actual) !== JSON.stringify(expected)) throw new Error("Delivery entries mismatch.");
    const metadata = JSON.parse(archive.readAsText("deployment-inventory.json"));
    if (metadata.format !== "GenericSidebar.OptionalResourceDelivery" ||
        metadata.isDataverseSolution !== false || metadata.version !== inventory.version ||
        metadata.requiresCoreVersion !== inventory.coreSolutionVersion ||
        !Array.isArray(metadata.files) || metadata.files.length !== files.length) {
      throw new Error("Delivery metadata mismatch.");
    }
    const metadataEntries = new Set(metadata.files.map(file => file.Entry));
    if (metadataEntries.size !== files.length) throw new Error("Duplicate delivery metadata entries.");
    for (const file of files) {
      const declared = metadata.files.find(item => item.Entry === file.Entry);
      if (!declared || declared.Source !== file.Source || declared.Type !== file.Type) {
        throw new Error(`Delivery metadata mismatch: ${file.Entry}`);
      }
      if (!archive.readFile(file.Entry).equals(file.bytes)) {
        throw new Error(`Delivery content mismatch: ${file.Entry}`);
      }
      if (typeof declared.Sha256 !== "string" || declared.Sha256.toLowerCase() !== fingerprint(file.bytes)) {
        throw new Error(`Delivery hash mismatch: ${file.Entry}`);
      }
    }
  }
  return {
    resources: files.slice(0, inventory.resources.length).map(file => ({ entry: file.Entry, sha256: fingerprint(file.bytes) })),
    schemaSources: files.slice(inventory.resources.length).map(file => ({ entry: file.Entry, sha256: fingerprint(file.bytes) })),
    bundleVerified: Boolean(bundlePath),
    nativeAcceptance: "not-run"
  };
}
