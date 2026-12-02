/*
=============================================================================
COMPONENT:    Offline H009 Resource Evidence Verifier
FILE:         scripts/engineering/resource-readback.mjs
VERSION:      1.0.0
AUTHOR:       Generic.Sidebar Team
LAST UPDATED: 2026-12-02
ENVIRONMENT:  Node.js
OVERVIEW:     Check a supplied resource export against the intended source.
ARCHITECTURE: Pure evidence comparison; no Dataverse client or authentication.
FEATURES:     Exact canonical names; legacy alias cannot satisfy SSO dependency.
PREREQUISITES: Caller supplies explicit expected resources and environment.
SECURITY MODEL: Evidence only; no live permissions/native acceptance claims.
KNOWN LIMITATIONS: Export provenance requires independent owner verification.
TEST CASES:   tests/engineering/resource-readback.test.mjs
CHANGELOG:    v1.0.0 2026-12-02 H011-R2/H009 offline evidence verification.
NON-NEGOTIABLES: Never recreate the legacy canvas or infer live authorization.
=============================================================================
*/
import { Buffer } from "node:buffer";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { canonicalTextBytes, fingerprint, verifyEnterpriseContract } from "./enterprise-contract.mjs";

export function verifyResourceReadback(snapshot, requiredResources, expectedEnvironment, now = Date.now()) {
  if (!snapshot || snapshot.schemaVersion !== 1 || !Array.isArray(snapshot.resources)) {
    throw new Error("Invalid resource snapshot.");
  }
  if (!expectedEnvironment || typeof expectedEnvironment.id !== "string" ||
      !/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(expectedEnvironment.id) ||
      typeof expectedEnvironment.name !== "string" || !expectedEnvironment.name.trim() ||
      typeof snapshot.environment?.id !== "string" ||
      snapshot.environment.id.toLowerCase() !== expectedEnvironment.id.toLowerCase() ||
      snapshot.environment?.name !== expectedEnvironment.name) {
    throw new Error("Resource snapshot environment mismatch.");
  }
  const age = typeof snapshot.observedAt === "string" ? now - Date.parse(snapshot.observedAt) : NaN;
  if (!Number.isFinite(age) || age < 0 || age > 60 * 60 * 1000) {
    throw new Error("Resource snapshot must be observed within the preceding hour.");
  }
  if (!Array.isArray(requiredResources) || !requiredResources.length) throw new Error("Required resource plan is empty.");
  const actual = new Map();
  for (const resource of snapshot.resources) {
    if (!resource || typeof resource.name !== "string" || !/^[A-Za-z0-9_.-]+$/.test(resource.name)) {
      throw new Error("Invalid resource name in snapshot.");
    }
    if (actual.has(resource.name.toLowerCase())) throw new Error(`Duplicate resource in snapshot: ${resource.name}`);
    actual.set(resource.name.toLowerCase(), resource);
  }
  const verified = [];
  const expectedNames = new Set();
  for (const resource of requiredResources) {
    if (!resource || typeof resource.name !== "string" || !/^[A-Za-z0-9_.-]+$/.test(resource.name) ||
        !Number.isInteger(resource.type) || !Buffer.isBuffer(resource.bytes) ||
        expectedNames.has(resource.name.toLowerCase())) throw new Error("Invalid required resource plan.");
    expectedNames.add(resource.name.toLowerCase());
    const installed = actual.get(resource.name.toLowerCase());
    if (!installed || installed.name !== resource.name) throw new Error(`Missing required resource: ${resource.name}`);
    if (installed.webresourcetype !== resource.type) throw new Error(`Resource type mismatch: ${resource.name}`);
    if (typeof installed.content !== "string" ||
        !/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(installed.content)) {
      throw new Error(`Invalid base64 resource content: ${resource.name}`);
    }
    const bytes = Buffer.from(installed.content, "base64");
    const text = [1, 2, 3, 4].includes(resource.type);
    const expected = text ? canonicalTextBytes(resource.bytes) : resource.bytes;
    const observed = text ? canonicalTextBytes(bytes) : bytes;
    if (!observed.equals(expected)) throw new Error(`Content mismatch: ${resource.name}`);
    verified.push({ name: resource.name, sha256: fingerprint(observed) });
  }
  return {
    evidence: "offline-only", provenance: "caller-supplied-unverified",
    resources: verified, nativeAcceptance: "not-run", effectiveLayerAcceptance: "not-run", permissions: "not-run",
  };
}

export function requiredResources(root, mode) {
  if (!["core", "enterprise"].includes(mode)) throw new Error("Resource mode must be core or enterprise.");
  const directory = join(root, "solution/GenericSidebar/WebResources");
  const resources = readdirSync(directory).filter(name => name.endsWith(".data.xml")).map(file => {
    const metadata = readFileSync(join(directory, file), "utf8");
    return {
      name: metadata.match(/<Name>([^<]+)<\/Name>/)?.[1],
      type: Number(metadata.match(/<WebResourceType>(\d+)<\/WebResourceType>/)?.[1]),
      bytes: readFileSync(join(directory, file.replace(/\.data\.xml$/, ""))),
    };
  });
  if (mode === "enterprise") {
    const inventory = JSON.parse(readFileSync(join(root, "config/enterprise-resources.json"), "utf8"));
    verifyEnterpriseContract(root, inventory);
    resources.push(...inventory.resources.map(resource => ({
      name: resource.name, type: resource.type, bytes: readFileSync(resolve(root, resource.source)),
    })));
  }
  return resources;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [snapshotPath, mode, id, name] = process.argv.slice(2);
  if (process.argv.length !== 6) {
    throw new Error("Usage: node scripts/engineering/resource-readback.mjs <snapshot.json> <core|enterprise> <expected-environment-id> <expected-environment-name>");
  }
  if (statSync(snapshotPath).size > 10 * 1024 * 1024) throw new Error("Resource snapshot exceeds 10 MiB.");
  const root = resolve(fileURLToPath(new URL("../..", import.meta.url)));
  let snapshot;
  try {
    snapshot = JSON.parse(readFileSync(snapshotPath, "utf8"));
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    throw new Error("Resource snapshot is not valid JSON; input content is not included in diagnostics.");
  }
  console.log(JSON.stringify(verifyResourceReadback(snapshot, requiredResources(root, mode), { id, name }), null, 2));
}
