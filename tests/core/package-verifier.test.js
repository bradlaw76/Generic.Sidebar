/*
=============================================================================
COMPONENT:    Core Package Verifier Regression Tests
FILE:         tests/core/package-verifier.test.js
VERSION:      1.3.1
AUTHOR:       Generic.Sidebar Team
LAST UPDATED: 2026-12-03
ENVIRONMENT:  Node.js | Vitest | PowerShell | ZIP

OVERVIEW
-----------------------------------------------------------------------------
Verifies normalized text comparison and exact binary package comparison.

CHANGELOG
-----------------------------------------------------------------------------
v1.3.1  2026-12-03  Accept PowerShell diagnostic line wrapping on Ubuntu
v1.3.0  2026-12-03  H009 distinguish package parity from strict Core-only composition
v1.2.0  2026-11-17  H008 verify Core v12 and complete separate enterprise delivery
v1.1.0  2026-09-05  Added exact binary equivalence and corruption coverage
v1.0.0  2026-09-05  Added normalized line-ending and content-drift coverage
=============================================================================
*/
import { mkdtempSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import AdmZip from "adm-zip";
import { afterAll, describe, expect, it } from "vitest";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const sourcePackage = resolve(root, "GenericSidebar_1_0_0_12.zip");
const verifier = resolve(root, "scripts/verify-core-package.ps1");
const temporaryRoot = mkdtempSync(join(tmpdir(), "generic-sidebar-package-verifier-"));
const unpackedResources = resolve(root, "solution/GenericSidebar/WebResources");

function getMappings() {
  return readdirSync(unpackedResources)
    .filter((name) => name.endsWith(".data.xml"))
    .map((metadataName) => {
      const metadata = readFileSync(resolve(unpackedResources, metadataName), "utf8");
      const entryName = metadata.match(/<FileName>\/?([^<]+)<\/FileName>/)?.[1];
      const resourceType = Number(metadata.match(/<WebResourceType>(\d+)<\/WebResourceType>/)?.[1]);
      if (!entryName || !resourceType) throw new Error(`Invalid web-resource metadata: ${metadataName}`);
      return {
        entryName,
        resourceType,
        sourcePath: resolve(unpackedResources, metadataName.replace(/\.data\.xml$/, ""))
      };
    });
}

const mappings = getMappings();

function createPackage(name, transformText = (content) => content, transformBinary = (content) => content) {
  const archive = new AdmZip(sourcePackage);
  for (const mapping of mappings) {
    const entry = archive.getEntry(mapping.entryName);
    if (!entry) throw new Error(`Package entry not found: ${mapping.entryName}`);
    const source = readFileSync(mapping.sourcePath);
    const content = [1, 2, 3, 4].includes(mapping.resourceType)
      ? Buffer.from(transformText(source.toString("utf8").replace(/\r\n?/g, "\n"), mapping), "utf8")
      : transformBinary(Buffer.from(source), mapping);
    archive.updateFile(entry.entryName, content);
  }
  const output = join(temporaryRoot, name);
  archive.writeZip(output);
  return output;
}

function verifyPackage(packagePath, ...options) {
  return spawnSync("pwsh", ["-NoProfile", "-File", verifier, "-PackagePath", packagePath, ...options], {
    cwd: root,
    encoding: "utf8",
    timeout: 30_000
  });
}

afterAll(() => {
  rmSync(temporaryRoot, { recursive: true, force: true });
});

describe("Core package verifier", () => {
  it("H009 refuses to certify the existing broad package as a Core-only deployment", () => {
    const result = verifyPackage(sourcePackage, "-RequireCoreOnly");
    expect(result.status).not.toBe(0);
    expect(`${result.stdout}\n${result.stderr}`).toContain("Core-only composition rejected:");
    expect(`${result.stdout}\n${result.stderr}`).toContain("incident");
  });

  it("H009 checks collateral in archive and XML even when roots claim only Core resources", () => {
    const makeFixture = (name, mutate = () => {}) => {
      const archive = new AdmZip(sourcePackage);
      for (const entry of archive.getEntries()) {
        if (!["solution.xml", "customizations.xml", "[Content_Types].xml"].includes(entry.entryName) &&
            !mappings.some((mapping) => mapping.entryName === entry.entryName)) archive.deleteFile(entry.entryName);
      }
      const solution = archive.readAsText("solution.xml").replace(
        /<RootComponents>[\s\S]*?<\/RootComponents>/,
        '<RootComponents><RootComponent type="61" schemaName="sidebar_sidebar.html" behavior="0" /></RootComponents>'
      );
      archive.updateFile("solution.xml", Buffer.from(solution));
      archive.updateFile("customizations.xml", Buffer.from(
        "<ImportExportXml><Entities/><WebResources/><Languages/></ImportExportXml>"
      ));
      mutate(archive);
      const path = join(temporaryRoot, name);
      archive.writeZip(path);
      return path;
    };
    const composed = verifyPackage(makeFixture("composition-only-fixture.zip"), "-RequireCoreOnly");
    expect(composed.status, composed.stderr).toBe(0);
    const report = JSON.parse(composed.stdout);
    expect(report.CoreOnlyComposition).toBe("passed-explicit-allowlist");
    expect(report.DeploymentAuthorized).toBe(false);
    expect(report.HtmlIsolationAcceptance).toBe("not-assessed-C06-remains-gated");

    for (const section of ["Workflows", "AppModules", "connectionreferences"]) {
      const path = makeFixture(`${section}-collateral.zip`, (archive) => {
        archive.updateFile("customizations.xml", Buffer.from(
          `<ImportExportXml><Entities/><${section}><component/></${section}></ImportExportXml>`
        ));
      });
      const result = verifyPackage(path, "-RequireCoreOnly");
      expect(result.status).not.toBe(0);
      expect(`${result.stdout}\n${result.stderr}`).toContain("customizations section");
      expect(`${result.stdout}\n${result.stderr}`).toContain(section);
    }
    const unrelatedFile = makeFixture("extra-flow-file.zip", (archive) =>
      archive.addFile("Workflows/unlisted-flow.json", Buffer.from("{}"))
    );
    const result = verifyPackage(unrelatedFile, "-RequireCoreOnly");
    expect(result.status).not.toBe(0);
    expect(`${result.stdout}\n${result.stderr}`).toContain("archive entry");
    expect(`${result.stdout}\n${result.stderr}`).toContain("Workflows/unlisted-flow.json");
  }, 30_000);

  it("H007 builds the complete optional delivery inventory without adding it to Core", () => {
    const inventory = JSON.parse(readFileSync(resolve(root, "config/enterprise-resources.json"), "utf8"));
    const output = join(temporaryRoot, "enterprise-resources.zip");
    const result = spawnSync("pwsh", [
      "-NoProfile", "-File", resolve(root, "scripts/build-enterprise-resources.ps1"), "-OutputPath", output
    ], { cwd: root, encoding: "utf8" });
    expect(result.status, result.stderr).toBe(0);
    for (const path of [output, resolve(root, "GenericSidebarEnterpriseResources_1_0_0.zip")]) {
      const archive = new AdmZip(path);
      const deployment = JSON.parse(archive.readAsText("deployment-inventory.json"));
      expect(deployment.isDataverseSolution).toBe(false);
      const expected = [
        ...inventory.resources.map((resource) => `WebResources/${resource.name}`),
        ...inventory.schemaProvisioningSources.map((source) => `schema/${source}`),
        "deployment-inventory.json"
      ];
      expect(archive.getEntries().map((entry) => entry.entryName).sort()).toEqual(expected.sort());
      for (const file of deployment.files) {
        const canonical = readFileSync(resolve(root, file.Source), "utf8").replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
        expect(archive.readFile(file.Entry)).toEqual(Buffer.from(canonical, "utf8"));
      }
    }
    expect(mappings.some((mapping) => /sso|vz_AgentSidePanel/i.test(mapping.sourcePath))).toBe(false);
  });

  it("accepts equivalent LF and CRLF text resources", () => {
    const variants = [
      createPackage("runtime-lf.zip", (content) => content),
      createPackage("runtime-crlf.zip", (content) => content.replace(/\n/g, "\r\n"))
    ];

    for (const packagePath of variants) {
      const result = verifyPackage(packagePath);
      expect(result.status, `${basename(packagePath)}: ${result.stderr}`).toBe(0);
    }
  });

  it("rejects a substantive text content change", () => {
    const changedPackage = createPackage("runtime-content-change.zip", (content, mapping) =>
      mapping.entryName.includes("sidebar_sidebarhtml") ? content.replace("Generic Sidebar", "Changed Sidebar") : content
    );
    const result = verifyPackage(changedPackage);

    expect(result.status).not.toBe(0);
    const diagnostic = `${result.stdout}\n${result.stderr}`;
    expect(diagnostic).toContain("Packaged text does not match source after line-ending");
    expect(diagnostic).toContain("normalization:");
  });

  it("exercises exact byte comparison for an equivalent binary resource", () => {
    const packagePath = createPackage("binary-equivalent.zip");
    const result = verifyPackage(packagePath);
    expect(result.status, result.stderr).toBe(0);
    const report = JSON.parse(result.stdout);
    const logo = report.ResourceComparisons.find((resource) => resource.Name === "sidebar_genericsidebarlogo");
    expect(logo.Mode).toBe("ExactBytes");
    expect(logo.SourceHash).toBe(logo.PackagedHash);
  });

  it("rejects a one-byte change in a copied binary resource", () => {
    const changedPackage = createPackage(
      "binary-content-change.zip",
      (content) => content,
      (content, mapping) => {
        if (mapping.entryName.includes("sidebar_genericsidebarlogo")) content[0] ^= 0xff;
        return content;
      }
    );
    const result = verifyPackage(changedPackage);

    expect(result.status).not.toBe(0);
    expect(`${result.stdout}\n${result.stderr}`).toContain("Packaged binary does not match source byte-for-byte");
  });
});