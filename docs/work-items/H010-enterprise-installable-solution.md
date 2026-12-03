# H010 — Optional importable Generic Sidebar Enterprise solution

Status: authorized implementation request; draft seed only, not implemented or accepted.
Allocation: H000 #21, existing H010 distribution scope; H007 schema/resources and H009 native acceptance dependencies. No new H-number.
Baseline: PR #33, `b2b496a421d40db63ce13752db395aefc714c611`. Runtime archive provenance remains `5097cb19cf21715d16489160dabf1af2c186bff5`. Existing remote checkpoint `backup/20261203-h009-operational-protection` independently compared to the new branch before first edit: identical, zero ahead/behind/files.
Owner: existing local VS Code Copilot SDK integrated owner, coordinate H007/H009 and H011 custodians. This draft reserves a separate packaging scope; no second runtime writer or cloud dispatch. Existing PR #33 remains the source/security authority. Read and acknowledge owner directive #7380100457 on #33 and subsequent receipts. Reconcile current heads before each batch.

## Product requirement

Provide two independently versioned, installable Dataverse solutions, with a declared Enterprise dependency on Core and no reverse dependency. Keep the Core public solution suitable for direct static/no-auth agent embedding without optional components. The Enterprise add-on provides integrated SSO and the linked-agent picker, including linked no-auth agents supported by current runtime. It does not configure or grant Microsoft Entra authentication on its own.

- Core: existing GenericSidebar package, safe standalone install/upgrade, no newly introduced enterprise dependencies.
- Enterprise: proposed unique solution name GenericSidebarEnterprise (verify publisher/identity conventions and avoid collisions), downloadable versioned solution ZIP; declare supported Core version and required components. Choose final version based on actual checked artifacts; do not overwrite existing release assets.
- Preserve the current GenericSidebarEnterpriseResources_1_0_0.zip as historical resource delivery only; never relabel it as importable.
- Install Core first, Enterprise second only as needed; configure the agent and identity settings after installation. The administrator should not manually upload six resources or execute schema provisioning scripts for a normal supported install.

## Scope and implementation

Use the existing inventory `config/enterprise-resources.json`, `scripts/build-enterprise-resources.ps1`, `Add-SidebarSSOFields.ps1`, `scripts/create-generic-sidebar-agent-table.ps1`, schema definitions and existing tests as the source of truth. Inventory all optional components and actual dependencies before constructing an isolated unpacked solution project. Include all six exact logical names/types:
- sidebar_sso_bootstrap (JS)
- sidebar_sso_setup (JS)
- sidebar_sso_canvas (HTML; extensionless logical name)
- sidebar_sso_canvas_fallback.html (HTML)
- sidebar_sso_config_validator.html (HTML)
- vz_AgentSidePanelHTML.html (HTML)

Include required optional parent columns, linked-agent table, relationships and necessary administration forms/views/configuration support after reviewing component ownership and actual dependencies. Do not duplicate Core table ownership, recreate obsolete rwmcs aliases, or include unrelated Case/app/role/automation/connection changes. Use appropriate native solution/component identities and supported packing tooling; validate actual dependency declarations, not just a ZIP extension or invented manifest. No tenant exports containing private values in public Git; no tenant-specific settings, secrets, token URLs, client secrets, live agent IDs, credentials or new permission grants in distribution.

Allowed initial implementation paths: a new isolated enterprise solution source directory, new enterprise solution pack/verify scripts and focused package tests, new installation guide, this work-item file. Existing runtime resources, original schema sources, shared builders, Core manifests, README, workflows and H011 contracts are read-only inputs until the corresponding owner explicitly coordinates the change. Agree exact paths in receipt before writing. Coordinate README/download section and any common build/CI changes with PR #33/#32 and existing H010 Pages owner; don't duplicate their edits. Do not fork the authentication runtime; consume the corrected authoritative PR #33 bytes, preserve fail-closed behavior and static/no-auth compatibility. Finish independent packaging work without waiting on unrelated live acceptance when possible.

## Acceptance

- Offline native solution unpack/pack with supported tooling, validate solution.xml/customizations.xml/component metadata and actual type/identity/dependency mapping; no fake solution archive. Verify every embedded resource against corrected canonical source with hash normalization documented; inspect exact component/schema membership, no unintended Core overwrite, Case/app/flow/role/connection collateral.
- Separate Core-only and Core+Enterprise package-contract regressions. Core-only renders 1–4 panels and direct no-auth agent without optional schema/resources; enterprise missing/incomplete dependencies fail clearly; optional no-auth picker and authenticated-agent setup remain distinct. Existing full regression/CI stays intact; no weakening C06, stale-auth/navigation, H011 typed contracts or security gates. No registry/policy bypass.
- Reconcile with current H009 CRM9-only owner authorization (#33 comment 7380100457). Native validation by existing H009 owner only after target identity, fresh verified recovery, upgrade mapping/security gates and exact operation authorization. Test clean/supported upgrade install, existing resource and schema identities, layers, optional picker and actual authenticated SSO when approved environment configuration is available; verify installed resource hashes and effective permissions. No Contact Center access/mutation, no Entra permission/credential changes, no unrelated data writes. If native acceptance blocked, label not run; do not claim importability based on archive inspection alone.
- Verify stable versioned downloads, SHA-256, manifest/source mapping, install order, prerequisite/compatibility matrix, upgrade/rollback guidance, limitations, direct no-auth vs SSO examples and separate identity setup in README. Link both real installable packages after acceptance; preserve historical releases. No promotion to stable while security/native gates are open; no merge or public release inferred from this draft.

## Handoff and evidence

Before every source batch capture full SHA and verify exact dedicated remote backup (reuse unchanged verified ref). Preserve dirty local work, existing branches and owner locks. Commit/push, independently read back remote head, exact diff and package bytes; run adopted preflight, focused tests and exact-head hosted checks. Report source implemented / packed / offline verified / CRM9 installed / native UI accepted / live SSO verified separately. Acknowledge consumed comments and provide next eligible batch with package paths/hashes, backup ref and blocked gates. No new H-number, parallel runtime writer or deployment outside CRM9. Contact Center demo protection remains through December 11 inclusive.
