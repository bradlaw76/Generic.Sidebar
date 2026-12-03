# H114-GSB — Duplicate Sidebar Configuration

Status: Proposed; implementation and deployment not included in this specification PR.
Date: 2026-12-03
Product: Generic Sidebar Core

## Problem and outcome
Administrators need to reuse an existing sidebar configuration as a starting point without manually recreating panels, embeds, and styling or changing the working configuration. Add a reusable product feature, not an application-specific data script.

## User experience
On a saved Generic Sidebar Configuration record, expose a **Duplicate** command in the model-driven form command bar (primary placement). A single-selected-row grid command is desirable if supported by the existing command architecture; no bulk duplication in v1. Prompt for a new name, prefilled with the source name plus " – Copy". Explain that the duplicate is not the default and does not change active application bindings. Offer Duplicate and Cancel. On success, open the new record and show confirmation. On failure, keep the source open and show a useful, sanitized error. Disable repeat submission while pending. Support keyboard navigation, accessible labels, and existing model-driven styling. Do not place an administrative command in the end-user runtime sidebar.

## Functional requirements
- FR-01: Use the existing Dataverse table `sidebar_genericsidebar`, verified in README.md; discover actual primary name, entity set, field types, command metadata and relationships in the supported solution before implementation.
- FR-02: Retrieve the saved source by GUID under the current user's Dataverse permissions. For unsaved edits, require save or cancel before duplication; never silently save the source.
- FR-03: Create a new GUID and independently editable configuration. Copy all supported, writable business settings: up to four panel titles, instructions, embed definitions, icons, dimensions, styles, iframe policies, theming, and other verified configuration settings. Preserve references to shared web resources and existing agents; do not create or modify an agent.
- FR-04: Use an explicit, schema-validated allowlist with a documented copy/reset/reference/exclude mapping. Do not blindly copy all columns, IDs, ownership, audit fields, state/status, calculated/read-only fields, secrets, credentials, tokens, runtime state or application bindings. Reset acknowledgement (if supported) and default flag (`sidebar_default=false`); use normal Dataverse create ownership/security defaults. Never silently omit a supported business setting; document and surface unsupported settings safely.
- FR-05: Inspect relationships. Clone configuration-owned child records only if required for independent editing; preserve shared references and never clone constituent or operational data. Use an atomic Dataverse transaction for multiple dependent writes where supported; otherwise do not advertise successful duplication until complete and define safe rollback/recovery of only records created by this operation.
- FR-06: Enforce source read and target create/relationship privileges in the current environment; no elevated identity or cross-environment writes. Treat embed content as opaque data, not executable during duplication; do not expose content or credentials in logs. Respect existing security and authentication policy. Validate required name and actual schema constraints; handle alternate-key conflicts without overwriting. 
- FR-07: Preserve source record, active default selection, current app bindings, and running sidebar. No implicit activation, publishing, or changes to shared runtime resources.
- FR-08: Handle double-clicks, concurrent source deletion/changes, network failures and ambiguous create outcomes without uncontrolled retries or duplicate rows. Use a supported idempotency/reconciliation strategy; display actionable messages.
- FR-09: Package the command and any supporting component through the existing Core solution ALM process, with no unrelated changes. Update README, acceptance tests and release documentation when implemented; version only when warranted by the release process.

## Acceptance scenarios
1. Saved configuration with four panels and varied embeds: duplicate has distinct GUID, requested name, matching allowlisted values and shared references; source unchanged.
2. Source is the active default: duplicate is not default, original default and active application behavior unchanged.
3. Edit duplicate title, embed and any owned child configuration: source remains unchanged. Shared references intentionally remain shared and are documented.
4. Cancel dialog or reject invalid name: no Dataverse write. Dirty record: save/cancel guidance, no implicit source update.
5. Missing permissions, deleted source, invalid schema, duplicate-key conflict, child failure, and network timeout: no false success, no source mutation, no orphaned child records where atomicity is required, sanitized error and recovery guidance.
6. Double click or retry after an ambiguous response: no unintended duplicate; successful completion opens correct new GUID.
7. Optional fields absent in an older supported environment: deterministic supported behavior with no silent loss; compatibility matrix recorded.
8. Regression: existing pane initialization, native hyperlinks, tabs, popout, context switching, authentication and default resolution remain unchanged; follow UX_INVARIANTS.md and TEST_ACCEPTANCE.md.
9. Live nonproduction acceptance: verify the requested existing configuration can be duplicated, compare sanitized field mapping and before/after source/default state, and return both record URLs and GUIDs privately to owner. Do not include tenant identifiers or real configuration content in this public repo.

## Implementation gates and tasks
- [ ] Inspect current command bar customization, table metadata, solution source, existing Spec Kit conventions and pending runtime PRs. Resolve base/version drift with the working environment before coding.
- [ ] Produce mapping and command architecture plan; prefer supported model-driven command and Dataverse APIs over DOM injection.
- [ ] Implement command, dialog, copy service, authorization/error handling and transactional behavior as required.
- [ ] Add unit tests for mapping, resets, error/idempotency paths; integration tests for actual schema and command; run existing navigation regression suite.
- [ ] Reconcile source/package/release documentation, record test evidence and obtain deployment approval under existing governance.
- [ ] Validate in authorized nonproduction baseline environment; do not deploy to another tenant or change working demo configuration without separate authorization.

## Scope and dependencies
Independent H114-GSB product workstream; not H111 or H112. Coordinate with existing SSO, navigation and runtime changes without modifying their branches. No new Dataverse schema required unless verified necessary and reviewed. No bulk duplication, cross-environment migration, cloning agent resources, or automatic default activation. Exact command implementation and copy mapping remain to be determined from live metadata and source; this PR is specification-only.
