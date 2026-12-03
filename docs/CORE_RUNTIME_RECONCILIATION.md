# Generic Sidebar Core Runtime Reconciliation

**Status:** Separate source candidate; Contact Center operational baseline protected, native candidate acceptance pending
**Target solution:** `GenericSidebar_1_0_0_12.zip` (unpublished)
**Canonical HTML runtime:** 2.17.0
**Canonical JavaScript runtime:** 2.8.0

## H009 final pre-demo preparation - 2026-12-03

[Final custody/rehearsal/recovery request](H009_PREDEMO_REHEARSAL.md) preserves
exact17-resource private source, reconstructs H112 deployment from public patch
plus private base, and corrects `candidate/` versus adjacent handoff-file
confusion. Microsoft excludes subscription-based trials from system/manual
backup: request supported existing solution exports/second custody copy
separately, never attempt backup/conversion/restore under this freeze.

Full adopted preflight **200 PASS**, all198 preserved. Existing package
verifier's optional `-RequireCoreOnly` now rejects the actual broad archive's
Incident root plus collateral XML/files in focused regressions. Default
source/package parity remains unchanged and is not deployment authorization.
C06 explicitly remains unassessed/gated. No runtime/package/lock/tenant change.
H112 session still errors, no explicit freeze acknowledgement; supplied browser
is at sign-in, no available presenter session or interactive rehearsal claim.

## Owner-corrected operational baseline and demo protection - 2026-12-03

[Authoritative role map, installed/source comparison, hashes, demo checklist,
recovery custody and post-demo plan](H009_OPERATIONAL_BASELINE.md) supersede
the CRM9 deployment target assumption below. Exact Contact Center
`3516f962-1f69-e81b-8df1-5b52add15d0d` / `https://healthconnectcenter.crm.dynamics.com/`
is the working operational baseline (SubscriptionBasedTrial, solution 1.0.0.11).
Its Core exactly matches the H112 published hashes; the H111 Hub matches its
owner's later Dec 2 publication. CRM9 is an older standalone Sandbox, not
authoritative development. No installed overwrite or candidate superiority
claim is justified by tests/header/commit count.

Freeze only Contact Center Sidebar/demo-affecting dependencies through Dec 11
inclusive; no tenant lock or unrelated-development freeze. H111 acknowledged;
H112 durable notice delivered, direct acknowledgement unavailable. No native
write/new backup/export/presenter replay. The 196 existing regressions are
retained and two H111/static/no-auth tab/popout characterization cases added;
source resources/packages remain at 5097. All earlier target-specific requests
below are historical and require renewed owner approval.

## H009 authenticated read-only follow-through - 2026-12-03

The owner subsequently authorized bounded reads of the exact sandbox-request
environment ID. [Actual native inventory, exact deployment delta and the single
conditional deployment authorization request](H009_NATIVE_READINESS.md) now
supersede the unexecuted read-only request below. The ID authenticated, but its
observed label is **Brad - Generic Sidebar**. All four installed Core resources
differ, ten required Core columns and all optional resources are missing.
H011 correctly rejected real installed drift; no tenant write or deployment
occurred. A resource-only update or blind full-solution import is not certified.
Historical synthetic readback is not installed evidence.

## Consolidated integration and PR disposition - 2026-12-02

The existing isolated `fix/h004-h007-runtime-recovery` branch and draft #33
continue verified checkpoint `66b7fbce5051ebab155ccbe49f472c0726582548`
(hosted run `46957214336`). No competing implementation, PR, H-number or
owner-branch rewrite is created. H011 #32 remains pinned at
`5fd174f05e536953a5503ad53441a081c170b092`.

H112's clean shared-navigation candidate
`81939028e89cc8dcebf01367b1fc76aa7c3aa346` supplies the selectively integrated
`alwaysRender`, supported `pane.select()`, one-time pre-retention repair and
separate wrapping tab/action rows. Its owner was contacted directly in the
existing H112 session; that session returned an error, not an acknowledgement.
Owner adoption/native acceptance is therefore not claimed. The owner branch
and worktree are unchanged. No downstream SSA files or environment were changed.
The current H111 PR head observed was `2ed6dc1149a634981504e6cf2b2604d651a268fe`;
its reported native evidence belongs to that owner, not to this candidate.

Combined regression-first work additionally:

- Ignores superseded record configuration/auth completions and shares pending
  native pane creation. Retained same-config panes are selected without reload,
  preserving contextual agents; no new record-context protocol is invented.
- Bounds each Core Dataverse read and optional SSO dependency load at 10s.
  Failures are visible and retryable; no anonymous downgrade is introduced.
- Preserves the renderer shell on errors and exposes a **Retry** button.
  Newer configurations cannot be replaced by an older delayed read.
- Confines popout recovery to the panel content, never the tab/action rows.
  Page exit closes the owned popup, clears polling/hotkeys and removes frames;
  late reads cannot recreate them. Browser-cache restoration reinitializes.
- Leaves native host interactions outside the sidebar document alone. Local
  Chromium fixture hit tests and actual clicks at widths 360/500/550 verified
  four selectable wrapping tabs, no action overlap, tab switching during
  popout, retained iframe identity, static links/buttons and host menu/link
  activation. Popup tracking was mocked; this is **not Dynamics or H111 UAT**.

All original 182 cases are retained. The combined suite adds 14 behavioral cases
(52 pane/SSO and 33 renderer cases in the changed files), for **196 cases**:
28 engineering, 44 Core/package and 124 SSO/renderer/picker. Exact-head hosted
receipts are published on #33; local mocks never establish authenticated SSO.

### Owner-preserving sequence and dispositions

Heads were re-read, not inferred from timestamps. Open PR review threads had
no unresolved entries. H011's three recorded review findings are corrected in
the consumed R2 head; its rejection tests remain in the full preflight.

| PR / work | Observed head | Disposition | Integration meaning |
| --- | --- | --- | --- |
| #25 H004 | `32a2681207a8eb4491fe802059fc26bd1ec1fb42` | Integrate | Retain prerequisite Core/SSO reconciliation under its owner |
| #32 H011 | `5fd174f05e536953a5503ad53441a081c170b092` | Integrate | Engineering layer based on #25; already ancestor of #33 |
| #33 recovery/integration | `66b7fbce5051ebab155ccbe49f472c0726582548` before this increment | Retain | Sole consolidated product review candidate, stacked on #32 |
| #24 H007 | `f330ded5f53e366a96f52b478d1d46643333f4a7` | Supersede | Narrow fix already consumed; do not merge duplicate broad history |
| #23 H008 | `63df4d2e28c26157fb77acb4bbd4f76e4f837ab7` | Supersede | Existing regressions retained in chain and extended, not discarded |
| #26 H009 | `1d1f2a37795365adc198f00c04534badb685a69b` | Retain | Native acceptance owner/evidence; no stale documentation merge |
| #31 SSO reconciliation | `26829fb80809cba55d05641cc82cf5c6731f7113` | Supersede | Canonical dependency resolution carried here, never recreate legacy canvas |
| H112 shared navigation | `81939028e89cc8dcebf01367b1fc76aa7c3aa346` | Integrate | Selective compatible source delta plus combined regressions; downstream adoption deferred |

These are proposed review dispositions, **not PR closures or merges**. Following
future separate owner approval, preserve the ancestry sequence #25 -> #32 ->
#33. Do not cherry-pick whole H112 files over the newer optional runtime.
H009 native verification follows inventory/rollback authorization below; it
cannot be inferred from Git ancestry or another environment's H111 results.

Pre-integration complete-history bundle SHA-256:
`EF4BE82B925BE81B834DC75536E7EC758FAE286BBD0E0A07CC6403D369132076`.
Remote `backup/20261202-h004-integration-baseline` independently reads back at
`66b7fbce5051ebab155ccbe49f472c0726582548`. Earlier verified baseline/runtime/
audit refs and bundles remain intact. These are **Git** recovery points only.

## H004/H007/H008/H009 runtime recovery - 2026-12-02

The following optional-runtime evidence originated at `66b7fbc`. The current
Core source/package fingerprints below include the subsequent H112 integration.

This continuation consumes H011 PR #32 at exact commit
`5fd174f05e536953a5503ad53441a081c170b092`, rather than allocating another
H-number or recreating a framework. Branch `fix/h004-h007-runtime-recovery`
is isolated and published as [draft #33](https://github.com/bradlaw76/Generic.Sidebar/pull/33),
stacked on `engineering/h011-framework-adoption`. Runtime checkpoint: `d1a1444`.
Existing
#23/#24/#25/#26/#31/#32 remain with their current executors; this candidate
does not merge, rewrite or replace their branches. Original dirty SSO work,
architecture presentation WIP and existing worktrees remain untouched.

### Actual runtime changes

- Setup and validator require the exact current environment HTTPS redirect
  `/WebResources/sidebar_sso_canvas`; `.html`, query, fragment, other origin
  and missing values fail before authentication. The legacy
  `rwmcs_vzcopilotcanvas` resource is neither recreated nor accepted as a
  replacement for the canonical logical name.
- MSAL 2.x does not require the newer `initialize()` method. Library loading
  and client initialization are bounded at 10s; failed library loads are
  retryable. Each optional Dataverse read is bounded at 10s, silent requests
  at 5s, popup at 60s, complete exchange including response JSON at 15s, and
  picker canvas readiness at 20s. Timers settle/clear; late completion cannot
  install a token, navigate the selected frame or render disposed chat.
- Cached and returned accounts must match the configured tenant and current
  Dynamics user's `systemuser.azureactivedirectoryobjectid`. Missing, denied
  or ambiguous identity mapping fails closed, not to the first cached account.
- Picker dispatch uses unique agent-row GUIDs, not editable agent keys.
  Explicit parent failures never select a different default parent. History
  is scoped by configuration/user on the current origin; corrupt or denied
  storage cannot disable static agents or reset. Legacy global history is
  left untouched rather than silently attributed to another user/config.
- Selection generation invalidates queued button animations, old reads,
  authentication continuations and navigation. Canonical webresource name/type
  inventory precedes auth; unavailable reads are not misreported as absence.
  Ready requires exact origin, iframe window, handoff and current generation,
  not `src` assignment or iframe load.
- The Entra bearer is confined to the approved exchange request header, never
  a conversation activity or navigation URL. Legitimate OAuth cards and sign-in
  messages are no longer suppressed. Web Chat 4.18.0 and MSAL Browser 2.38.3
  use fixed, SHA-384-integrity-checked browser assets, not mutable `/latest/`.
- The existing optional seeder requires explicit HTTPS environment, exact
  parent, reviewed allowlisted manifest and already-authorized headers. It
  does not invoke Azure CLI, invent sample rows or silently enable agents.
  Ambiguous existing children fail before any write. Only offline mocked REST
  tests were executed; even `WhatIf` requires separately authorized reads.

Static/no-auth regressions pass without mandatory enterprise dependencies.
Core opener/renderer and Core ZIP now include the integration described above.
The small local read bounds remain inside each existing resource so static
initialization does not depend on loading the optional authentication module.
There is no new runtime resource, scheduler, service or framework fork.

### Executable evidence and package identity

Windows / Node 22.23.5 local evidence:
`node scripts/engineering/preflight.mjs check` passes **182 cases**:
28 engineering (including five offline seeder cases), 44 Core/package and
110 SSO/picker cases, plus existing ESLint, runtime/schema checks, skill pins,
enterprise source/delivery contract and Core package verifier. New regressions
were first observed failing against the relevant old behavior, including
invalid redirects, MSAL 2.x, stalled silent/read/body operations, incorrect
identity, stale selections and unsafe OAuth middleware. Hosted Node 24 results
must be read from the exact published head, not inferred from local execution.
Both existing coverage commands execute after the dependency remediation;
their instrumented files are not the evaluated HTML/VM runtime, so no runtime
line-coverage percentage is claimed. Behavioral assertions execute actual source.

The adopted H011 preflight envelope still labels its original H011 workstream
and owner. Reusing its checks does not claim that owner/lease or mark H011 Done.
The pinned external adapter's Initialize/Lessons actions also passed in a new
isolated external state directory; catalog 1.1.4 returned object digest
`8f9f5d5d71b75fc9249101672cbe4b7833b7e2e9d56a32cd2bd238c89ed70ab2`.
L006/L007/L008/L009/L015/L031 informed preservation, bounded checks, exact
checkpoints, owner fences, remote readback and dependent acceptance. QueueNext
was not invoked; bradlaw76/Power-Platform-vs-code-starter-automation-pipeline#33
remains upstream-owned and nonblocking.
Existing Spec Kit spec/plan and selected pinned TDD/diagnosis guidance were reused.

| Artifact | SHA-256 | Meaning |
| --- | --- | --- |
| `GenericSidebar_1_0_0_12.zip` | `C1A5E0EC64A5CF36D664B7DECBE31428A2D4EC6897CD6B6B5DDB9B37EA8CFA79` | Rebuilt unreleased integrated Core; four resource mappings verified |
| `GenericSidebarEnterpriseResources_1_0_0.zip` | `AD6A4A113C8BBA5B913FE2ED10C3A53A69084BCCBA4C379F4EC4A706EA77A845` | Rebuilt six-resource/two-schema delivery archive; **not an importable solution** |

H009's adopted offline readback CLI was executed over all ten required resources
using an explicitly labeled **synthetic source snapshot**, not an environment
export. Result: `offline-only`, `caller-supplied-unverified`; native acceptance,
effective layers and permissions all `not-run`. The following are expected
source fingerprints, not observations of installed/published tenant content.
Text uses the verifier's canonical UTF-8/LF contract; binary bytes are exact.

| Required logical name | Type | Expected SHA-256 |
| --- | --- | --- |
| `sidebar_genericsidebarlogo` | 11 | `7d02852f9c3d55d995e0357f39d6f73fb25f3eb13dee94d2fd3ca13e8bd89b44` |
| `sidebar_sidebar.html` | 1 | `696d7cbaa80ae9bc7b8b766f8b3c10bf02b0fc37e95ea022b77e94dbf472c5ec` |
| `sidebar_sidebar.js` | 3 | `c65b907433864b25487c63a3a1f8de0dcdf1b5fb51f7e87af41787e4c17c39b3` |
| `sidebar_welcome` | 1 | `2d62cc4ed87903b628e92563a1081c2801232d5fdd3107bd957bc633d68a389f` |
| `sidebar_sso_bootstrap` | 3 | `4f3a607ab68cf03344278c00d04699cd3b9c4cc208fc1e194b5ca7d73026ad8e` |
| `sidebar_sso_setup` | 3 | `5b2c61ea11475e83a8c49080f965059411863cb49dd12ea415af0792ebda652e` |
| `sidebar_sso_canvas` | 1 | `1ca0a72a36625aa0941b52d7ab65b4be631052ef26fb77b431eb04d6ef5fb448` |
| `sidebar_sso_canvas_fallback.html` | 1 | `6de9b10ca5bb0ab8109415924a5f526a0a3b4d873a27d3b7ba7e0d71bb5ef89d` |
| `sidebar_sso_config_validator.html` | 1 | `a90125c9f63932efe9eb3d9e03a23855f026e5f165ce2a6406e7168af1ef7098` |
| `vz_AgentSidePanelHTML.html` | 1 | `d19a7d72f62f1d9159f29a4acb0697d21486349149c07daa47ad3ae160d49797` |

Use the existing CLI with a fresh, owner-verified export (preceding hour) and
explicit expected environment GUID/name:

```powershell
node scripts/engineering/resource-readback.mjs <snapshot.json> enterprise <environment-guid> <environment-name>
```

Snapshot shape, freshness checks and provenance limits remain defined by
`scripts/engineering/resource-readback.mjs`; do not manufacture a fresh timestamp
for an old export. Core-only mode remains independent of optional resources.

### Preservation and owner-dependent gates

- A complete-history bundle was verified before implementation, SHA-256
  `018137863427AB3AD73A92B56A6D52F46E17EFCDFBD7420C2D84DF8C169773AF`.
  Remote `backup/20261202-h004-runtime-baseline` was subsequently pushed and
  independently read back at exact `5fd174f05e536953a5503ad53441a081c170b092`.
  It is not claimed to precede every edit. Existing H004 verified remote
  backup at `32a2681207a8eb4491fe802059fc26bd1ec1fb42` is intact.
- H112's selected shared source delta is integrated above, not copied wholesale.
  Owner acknowledgement/downstream adoption and real Dynamics interaction
  acceptance remain outstanding; no source PR merge or downstream write occurred.
- Public GitHub advisory queries identified and enabled fixes despite npm audit
  HTTP400/TLS failures: both Vitest/coverage manifests and resolved mocker now
  use 4.1.12; `adm-zip` uses 0.6.1. This addresses three Vitest/mocker and eight
  ZIP advisory ranges documented in [security guidance](../SECURITY_GUIDE.md).
  Final pins, other direct packages and resolved Vite/Rolldown returned no
  matches in scoped public queries. Full transitive/bundled-browser audit and
  private Dependabot enumeration remain **incomplete**, not clean. Normal npm
  clean locked installs and preflight pass; no TLS/scope/security-setting bypass.
  Browser asset identity/SRI is not native-CSP clearance.
- A subsequent complete public lock-inventory scan found additional transitive
  issues. Supported updates now use ESLint 10.15.0, minimatch 11.0.9,
  brace-expansion 5.1.0, Undici 8.13.1 and ws 8.23.0. Final 251-version public
  recheck leaves one **critical** active advisory: cross-spawn 7.0.6 under
  ESLint, GHSA-ghv9-86vm-4v8m. Its advised 7.1.0 is unavailable from the
  configured registry; official-registry verification fails transport/TLS.
  Subsequent integration investigation verified upstream 7.1.2 and ESLint
  10.16.0 releases, but configured distribution returns E404 for both.
  Upstream source release is not registry artifact/integrity verification.
  Fixed `eslint .` does not use the inspected
  config-inspection/environment-reporting spawn paths, but no waiver/clean
  status is inferred. A second picomatch match is explicitly withdrawn.
  Maintained patch availability is an upstream/distribution release gate,
  not a reason to downgrade/override dependencies or change credentials.
- Administrator-authored HTML remains a trusted embedding surface, not a
  sandbox guarantee. OAuth protocol suitability and actual authenticated bot
  identity require real acceptance. Rendering/ready signals do not prove SSO.

### Consolidated next-stage authorization request (not executed)

**Target:** Brad - Generic Sidebar Sandbox,
environment ID `be1878e4-0b53-e7ab-89df-87688979ac97`.
**Requested, not granted or executed:** one bounded authenticated read-only
preflight using the existing approved identity. Confirm the exact HTTPS
organization URL, model-driven app ID, parent configuration and selected agent
row GUIDs before reads; none is inferred from the environment name or ID.
No native operation was executed under this instruction.

1. Read exact resource GUID/name/type/content plus published/effective layer and
   solution membership; identify bindings, missing canonical dependencies and
   drift without recreating the legacy canvas or changing bindings.
2. Read installed solution unique names/versions and resource component versions,
   relevant schema, effective permissions and the approved current user's
   Dynamics-to-Entra mapping; verify existing registration/redirect/consent
   configuration by approved read-only evidence. Do not acquire another identity.
3. Verify current recovery point/export identity, retention and restore owner,
   including exact resource-GUID before-images, hashes and published/layer state.
   November recovery exports are historical/expired, not usable authorization.
4. Compare the ten exact logical names/types/current expected source hashes in
   the table above. Desired source is Core solution 1.0.0.12, HTML 2.17.0,
   JS 2.8.0 and optional versions in `SYSTEM_MANIFEST.json.md`. **Installed
   versions/hashes, layers, permissions and fresh native rollback are unknown.**
   Run H011 readback only on a fresh attributable export; never relabel a
   synthetic snapshot as an installed observation.
5. Produce sanitized, independently attributable readback and a resource-GUID,
   hash-, layer- and environment-exact proposed change/rollback plan. Keep tokens,
   personal identity values and tenant content out of public GitHub receipts.

**Potential subsequent components, not an approved change plan:** the two changed
Core resources (`sidebar_sidebar.html`, `sidebar_sidebar.js`) inside the verified
four-resource Core ZIP, and only missing/drifted canonical optional resources
from the six-resource delivery archive. Optional schema, bindings, forms, default
rows and authentication settings require explicit inventory-based decisions;
the archive is not an importable solution. Do not run schema/seeder scripts.
Preserve unrelated components and the obsolete resource's before-state without
recreating it. Rollback must restore the exact target before-images through
the selected owner; Git bundles or the older v12 ZIP are not native rollback.

**Native validation plan after separately approved access/change scope:**
Core-only/static/no-auth without enterprise dependencies; two/four panels and
multiple linked agents; rapid Case/record/agent switching while retaining the
intended H111 contextual experience; hide/show/reopen and one-time legacy pane
repair; tab, popout, zoom, native menu/hyperlink/button interaction at narrow
widths and supported browser zoom; iframe readiness, timeout, Retry and cleanup;
real current-user Entra initialization/consent/token-exchange and failure
handling. Use owner-approved nonproduction test records and an agent whose
side effects are known. Authenticated agent conversation/sign-in may create
service/session/audit data and requires separate permission; inventory approval
does not authorize these interactions.

**Impact/exclusions:** read-only inventory creates ordinary service read/audit
traffic, not product mutations. Keep exports/tokens/user identifiers private.
No tenant writes, schema execution, import, deployment/publish, Entra changes,
seeding, conversation test traffic, PR merge, release or SSA downstream access
is requested. Any subsequent plan must enumerate GUIDs, exact bytes, layer and
solution effects, owner fences, supported security-patch availability and a
fresh rollback before approval. All native/SSO acceptance remains **NOT RUN**.

## H004 selective reconciliation

Base: `main=fbea924`. Core source/schema/build gates were reused from #18
`28daba3`; the completed H008 tests/workflow from `5715d18` and H003 historical
manifest from `ffaf510` are carried without recreation. Committed SSO source
`7e09de7` plus H007's narrow `f330ded` fix supplies optional resources and
characterization tests; no SSO/designer/simulator history is merged wholesale.

The original workspace's pre-existing SSO hardening (bootstrap, setup, canvas,
validator, test loader and SSO tests) was copied from a hash-verified persistent
backup. Originals remain uncommitted and untouched. This snapshot preserves
identity-keyed MSAL clients, same-resource scopes, restricted endpoint exchange,
redirect rejection, text-only errors and expiring single-use token handoffs.

| Conflict path | Resolution |
| --- | --- |
| `.gitignore` | Union dependency, coverage and local/generated archive exclusions; do not hide versioned release artifacts. |
| `README.md` | Preserve current main release context; distinguish local v12, historical v7 and published v11; document optional dependencies and no live certification. |
| `SYSTEM_MANIFEST.json.md` | PRE_RELEASE v12 candidate, separate published v11 identity, no claimed released artifact or live acceptance. |
| `package.json` | Keep Core test/validator tooling; retain Power Apps SDK as optional development integration; add the existing SSO suite entry point. |
| `package-lock.json` | Regenerated from that manifest; verify a clean locked dependency install. |
| `web resources/sidebar_sidebar.html` | Core build/render/sizing/persistence with optional agent-tab insertion and SSO keyboard shortcuts; legacy title fallback and hidden tabs for any single panel are authoritative. Errors remain text, not executable markup. |
| `web resources/sidebar_sidebar.js` | Core pane API/lifecycle plus SSO config/route tracking and ordered loading; only an explicitly missing optional column permits legacy retry, never a generic read/permission failure. |

Linked-agent queries run only when Agent Menu Tab is selected. Successful empty
queries retain configured embeds; dependency failures display an error.
The picker reuses the shared SSO orchestrator instead of hardcoded credentials
or URL bearer tokens. Its standalone bundled list is an inert preview only.
Optional SSO/agent resources and schema are inventoried separately in
`config/enterprise-resources.json` and delivered by the exact-byte-verified
`GenericSidebarEnterpriseResources_1_0_0.zip` (canonical UTF-8/LF text and
per-entry SHA-256, independent of checkout line endings). This optional delivery archive is
not a Dataverse solution and must not be imported as one. Its schema scripts
are not executed locally. H005/H006/H007 local checks do not replace H009 hosted
acceptance or certify an optional solution import.

H003's `docs/H003_PUBLISHED_ZIP_EVIDENCE.json` now records the read-only downloaded
v11 bytes (SHA-256 matches GitHub), all six mapped resources, 57 parent and 30
agent fields, and source comparisons to tag/SSO/Core commits. The v11 asset
omits all six optional enterprise resources. Several resource/source comparisons
differ, so complete published-source parity remains explicitly uncertified.

The hourly monitor's H000 receipts 6952569557/6950855908 were acknowledged.
Existing #18 theme/color and metadata/doc review findings are addressed in this
candidate; original PR review threads are not blanket-resolved.

## Purpose

Generic Sidebar solution 1.0.0.5 does not package the active Core source runtime. The package contains a single-panel HTML renderer with no embedded version marker and JavaScript marked 2.3.0, while the repository contains a multi-panel HTML renderer marked 2.14.0 and JavaScript marked 2.5.0. This reconciliation selects one canonical Core behavior, adds automated acceptance coverage, and establishes a reproducible PAC CLI packaging process.

The canonical Core contract supports one through four configured panels. This limit comes from `SPEC.md`, `specs/main/spec.md` requirement FR-002, and `TEST_ACCEPTANCE.md`; it is implemented by the runtime, Dataverse schema, and main configuration form.

The generated ZIP is authoritative for installed behavior. The build must use version-controlled unpacked solution source and `pac solution pack`; editing a ZIP directly is not supported.

## Capability Matrix

| Capability | Current source behavior | Package 1.0.0.5 behavior | Selected canonical behavior | Implementation location | Acceptance test |
| --- | --- | --- | --- | --- | --- |
| Single-panel backward compatibility | Reads panel 1 from indexed fields with a `sidebar_title` fallback; hides tabs when only one panel has content. | Reads legacy `sidebar_title`, `sidebar_instructions`, and `sidebar_embedcode`; has no tabs. | A legacy panel 1 record renders unchanged and the tab row remains hidden. | `sidebar_sidebar.html`: `buildPanels`, `renderRuntime` | `CORE-001 single panel renders without tabs` |
| Four-panel capacity | Reads all four indexed title/instruction/embed field groups and creates every configured frame. Configurations may leave any trailing panel empty. | Supports only `sidebar_embedcode`. | Render all four supported panels in field order while continuing to support configurations with fewer panels. | `sidebar_sidebar.html`: `buildPanels`, `renderRuntime` | `CORE-002 four configured panels render in order` |
| Tab switching | Buttons call `setActivePanel`; inactive frames are hidden. | Not supported. | Selecting a tab updates the active tab, instructions, controls, and visible frame without navigation. | `sidebar_sidebar.html`: `setActivePanel` | `CORE-003 tab switching changes visible panel` |
| Iframe retention | Creates all panel iframes up front and changes `display`. | Creates one iframe for the single embed. | Create each configured iframe once; tab changes only visibility so embedded state is retained. | `sidebar_sidebar.html`: `createPanelFrame`, `setActivePanel` | `CORE-004 tab switching retains iframe instances` |
| Active-panel persistence | Stores the selected panel index in per-config `sessionStorage`. | Not supported. | Restore a valid saved panel for the same configuration and fall back to panel 1 for missing or stale values. | `sidebar_sidebar.html`: `saveActivePanel`, `getInitialPanel` | `CORE-005 active panel persists per configuration` |
| Zoom | URL panels expose Fit/Reset; phone and Genesys titles start zoomed. | Not supported. | URL panels support Fit/Reset and configured phone/Genesys panels auto-zoom; inline HTML panels do not expose zoom. | `sidebar_sidebar.html`: `toggleZoom`, `syncPanelControls` | `CORE-006 zoom toggles URL panels only` |
| Pop-out | URL panels and HTML embeds containing an iframe URL can open a named window. | Not supported. | Pop out eligible content to the named `SidebarPopout` window and replace only the active embedded frame with a placeholder. | `sidebar_sidebar.html`: `popOutPanel`, `showPopoutPlaceholder` | `CORE-007 eligible panels pop out without affecting siblings` |
| Focus/restore | Placeholder can focus the external window or restore the embedded frame; external close is detected. | Not supported. | Bring an open pop-out to front, restore its retained iframe, and automatically restore when the window closes. | `sidebar_sidebar.html`: `focusPopoutWindow`, `restoreEmbeddedContent`, `checkPopoutWindow` | `CORE-008 focus and restore preserve the embedded frame` |
| Repeat-navigation suppression | Tracks `configId` on `window` and skips `pane.navigate` when an existing pane already has the same configuration. | Always navigates when opened. | Reuse the pane and suppress navigation only for the same non-empty configuration; navigate when the configuration changes or a pane is newly created. | `sidebar_sidebar.js`: `shouldNavigate`, `openSidebar` | `CORE-009 repeated open suppresses same-config navigation` |
| Iframe width/height | Retrieves width and height but fixed `!important` CSS prevents configured values from taking effect. | Applies numeric width and height in pixels, defaulting to 100%. | Apply positive configured pixel dimensions after defaults; use responsive full size when absent or invalid. | `sidebar_sidebar.html`: `applyIframeOptions` | `CORE-010 iframe dimensions honor valid configuration` |
| Iframe style and permissions | Uses a fixed permission set and ignores `sidebar_iframestyle` and `sidebar_iframeallow`. | Applies configured style and permissions, with a default permission fallback. | Apply configured style and `allow`; preserve secure defaults when either value is empty. Reserved runtime visibility and identity attributes remain runtime-owned. | `sidebar_sidebar.html`: `applyIframeOptions` | `CORE-011 iframe style and permissions merge with defaults` |
| Color injection | Retrieves colors but does not apply them. | Applies instruction colors and injects CSS variables into inline HTML. | Normalize configured colors, theme the instruction band, and inject `--sidebar-primary`, `--sidebar-text`, and `--sidebar-link` into inline content. | `sidebar_sidebar.html`: `normalizeColors`, `applyDocumentColors` | `CORE-012 configured colors reach host and inline content` |
| Copilot URL theming | Treats Copilot iframe HTML as a generic iframe widget. | Detects Copilot file type and appends encoded Direct Line style options to supported Copilot URLs. | For Copilot file type only, theme supported Power Virtual Agents/Copilot Studio iframe URLs while preserving unrelated query parameters and non-Copilot URLs. | `sidebar_sidebar.html`: `applyCopilotTheme`, `prepareHtmlEmbed` | `CORE-013 Copilot URL receives encoded theme` |
| Invalid/missing configuration | Shows placeholders for missing config and no panels; displays retrieval errors. | Shows placeholders for missing config or empty embed; displays retrieval errors. | Show deterministic, non-throwing placeholders for missing ID, empty records, and invalid saved panel; render a safe error message for retrieval failure. | `sidebar_sidebar.html`: `renderPlaceholder`, `renderError`, `renderRuntime` | `CORE-014 invalid and missing configuration fail safely` |

## Packaging Contract

1. `solution/GenericSidebar` is produced once from solution 1.0.0.5 using `pac solution unpack` and then maintained as the version-controlled solution source.
2. `scripts/build-core-solution.ps1` copies the canonical HTML and JavaScript into their mapped unpacked web-resource files, validates the Core-only inventory, sets candidate version 1.0.0.12, and invokes local `pac solution pack`.
3. The build writes `GenericSidebar_1_0_0_12.zip`; historical archives are not this candidate or current release certification.
4. The verification script extracts the generated package to a temporary directory, derives every web-resource mapping from unpacked metadata, proves text content is identical after line-ending normalization, retains exact-byte checks for binary resources, rejects inventory mismatches, and reports SHA-256 hashes.
5. The unpacked entity includes every indexed column selected by the runtime; static validation fails before packing if any selected panel column is absent.
6. The main configuration form exposes all indexed panel columns; static validation fails if any indexed control is absent.
7. `CORE-015` extracts the committed ZIP and fails when any runtime-selected or filtered `sidebar_genericsidebar` field is absent from `customizations.xml`.

## Exclusions

The Core solution must not contain Android, Genesys, ACS, SSO, GenericSoftphone, `gensoft_*`, or any optional simulator/add-in component. Those products retain separate deployment and certification lifecycles.

## H008 Multi-panel Regression Verification

The local runtime suite in `tests/core/runtime.test.js` covers all 15 non-empty
combinations of the four supported panel slots, including sparse configurations.
It verifies tab visibility, field ordering, instructions, active-panel storage,
and retained iframe identity while switching through every configured panel.
The legacy two-panel regression additionally exercises primary-title fallback,
URL and Copilot iframe-snippet embeds, configured dimensions, instruction hiding,
and per-panel zoom state. A separate case verifies saved-selection isolation
between configurations and recovery after reducing four panels to two.

Run `npm test -- tests/core/runtime.test.js` from the repository root.
The `Core Runtime and Package Validation` workflow runs the runtime/schema
validator, complete Core test suite, and committed-package verifier on both
Windows and Ubuntu for pull requests, main/release pushes, and manual dispatch.
It uses the locked root dependencies and does not pack, import, deploy, or publish.
These are local jsdom regressions against the runtime/package reconciliation
baseline (PR #18), not hosted Dynamics, live Copilot, or Entra SSO acceptance.
The H008 test-only increment does not change or rebuild the solution package,
integrate the separate SSO branch, or authorize merging PR #18.
