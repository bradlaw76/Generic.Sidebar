# H007 / H009 — Missing legacy SSO canvas dependency

## Observed deployment defect

An installed Generic Sidebar linked-agent picker has two initialization paths. A configured static embed takes precedence; a non-embed SSO selection references `/WebResources/rwmcs_vzcopilotcanvas`. An authenticated, read-only Dataverse inventory in a downstream nonproduction deployment on November 30, 2026 (Eastern Time) reported no exact or substring resource matches for `vzcopilotcanvas`. The SSO navigation therefore has an unresolved resource dependency in that installation. No successful SSO launch, HTTP 404, or root cause beyond the missing inventory entry is claimed.

The legacy picker constructs its canvas navigation data from endpoint, user-token, agent-key and agent-type inputs. Do not reproduce tokens in logs, screenshots, URLs or this repository. The presence of a static embed is not evidence that the SSO branch works.

## Existing upstream remediation

This is a downstream deployment observation for the existing [H007 linked-agent diagnostics](https://github.com/bradlaw76/Generic.Sidebar/pull/24), [H004 Core/SSO integration](https://github.com/bradlaw76/Generic.Sidebar/pull/25) and [H009 nonproduction acceptance](https://github.com/bradlaw76/Generic.Sidebar/pull/26) workstreams, not a new H-number.

The unmerged H004 candidate at `32a2681207a8eb4491fe802059fc26bd1ec1fb42` already replaces the legacy alias:

- [Picker](https://github.com/bradlaw76/Generic.Sidebar/blob/32a2681207a8eb4491fe802059fc26bd1ec1fb42/SO%20Sign%20In/vz_AgentSidePanelHTML.html#L541): `CANVAS_URL = "sidebar_sso_canvas"`; validated shared SSO navigation replaces the legacy path.
- [Enterprise resource manifest](https://github.com/bradlaw76/Generic.Sidebar/blob/32a2681207a8eb4491fe802059fc26bd1ec1fb42/config/enterprise-resources.json): `sidebar_sso_canvas` is an HTML resource (type 1), sourced from `web resources/sidebar_sso_canvas.html`. The manifest lists six optional enterprise resources and explicitly marks solution packaging, Dataverse import and live SSO as unverified.
- [Dependency setup guidance](https://github.com/bradlaw76/Generic.Sidebar/blob/32a2681207a8eb4491fe802059fc26bd1ec1fb42/docs/agent-menu-tab-field-setup.md#linked-agent-dependency-failures): legacy rwmcs aliases and bearer-token URL parameters are not used by this candidate. The optional enterprise ZIP is a delivery bundle, not an importable Dataverse solution.

The picker file is not present at that path on current main. Do not infer which exact source revision produced the installed legacy picker or that the published Core package includes optional SSO assets. Preserve the existing H004 runtime owner's branch and reuse its supported candidate rather than building a duplicate legacy canvas.

## Required correction and acceptance

1. Inventory the actual installed picker, shared SSO bootstrap/setup, canonical canvas, solution membership, package hashes and required configuration/schema. Identify the deployed picker version and its resource-name contract, including the exact extensionless canonical Dataverse name.
2. Reconcile the legacy installation with the existing hardened H004 picker and optional enterprise resource delivery plan. In a separately authorized nonproduction environment, deploy the canonical dependency set together, with verified backups and rollback. Do not simply add a legacy alias or restore a token-bearing navigation URL.
3. Before an SSO navigation, validate resource availability and required configuration through supported mechanisms. Missing canvas or dependency must yield an actionable, non-sensitive error; do not silently downgrade an SSO agent to anonymous, preview or another agent. Reuse existing diagnostics where sufficient.
4. Add or extend packaging/runtime validation for unresolved resource references and missing/incorrectly named optional assets. Core-only installation must remain valid without optional enterprise resources.
5. Confirm a valid SSO linked-agent launch through the approved identity, correct canvas and short-lived supported handoff. Test missing resource, wrong name, missing configuration, permission denial, expired/replayed handoff and static embed behavior. Verify that no bearer token, identity credential or sensitive record data appears in URLs/logs. Distinguish controlled fixtures from live acceptance.
6. Verify the active deployment and document exact version, source/package/resource membership and live results. Preserve shared defaults, other agents, unrelated applications and existing direct embeds.

## Scope of this PR

Documentation-only cross-workstream handoff; no runtime changes, solution rebuild, deployment, new SSO resource, credential/configuration change, new H-number, merge or release. No new tests or live SSO runs were performed for this PR. The runtime candidate was inspected at the pinned source revision; its existing implementation and acceptance remain owned by H004/H007/H009. The downstream inventory observation is reported evidence, not an independent live Dataverse check by the PR author.

Active Case context transfer is a separate feature and not a condition of this missing-resource defect. Keep any future contextual bridge scoped and independently reviewed.
