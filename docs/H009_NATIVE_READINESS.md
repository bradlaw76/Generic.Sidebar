# H009 authenticated native readiness and deployment decision

> **Superseded target-role decision - December 3 owner correction:** this is
> historical **CRM9 standalone acceptance** evidence, not the authoritative
> development baseline or current deployment authority. CRM9 preparation,
> backups and environment-specific upgrade construction are suspended.
> [Contact Center operational baseline and scoped demo protection](H009_OPERATIONAL_BASELINE.md)
> govern current work through December 11 inclusive. Its installed solution is
> 1.0.0.11 with multi-panel schema and optional suffixed resources, unlike CRM9.
> Subsequent administrative reads confirmed CRM9 **Sandbox**, Contact Center
> **SubscriptionBasedTrial**. Preserve all assessment/rollback evidence below;
> its conditional deployment request is **not active authorization**.

Observed 2026-12-03. Existing draft [PR #33](https://github.com/bradlaw76/Generic.Sidebar/pull/33);
runtime baseline `5097cb19cf21715d16489160dabf1af2c186bff5`.
**Read-only inventory completed; deployment NOT authorized or performed.
Installed product behavior and authenticated SSO acceptance remain NOT RUN.**

## 1. Identity, provenance and boundaries

Every native read explicitly targeted environment
`be1878e4-0b53-e7ab-89df-87688979ac97`. Before collection, authenticated
`pac org who` / `pac env who --environment <exact-ID>` returned that exact ID,
URL `https://generic-sidebar.crm9.dynamics.com/` and organization
`85081f6e-a08e-f011-a701-001dd8025207`. The observed friendly name is
**Brad - Generic Sidebar**, not the requested **Brad - Generic Sidebar Sandbox**.
The exact authorized ID matched; the current administrative environment type
was not established. Confirm the label/type before any future mutation.
The existing shared PAC profile and its default organization were not changed.
The preserved H009 backup manifest records the same ID/name/URL and historical
type Sandbox; that historical owner-confirmed classification is not a fresh
administrative type check.

PAC 2.12.2 read installed solution metadata, exact-name web resources and
base64 content, solution membership, configuration counts, selected column
availability, app/components/sitemap/forms, role names and existing backups.
Resource capture checked identity, exact names/types, GUIDs and unambiguous
base64 before decoding. PAC may return exit 0 with `Error:`; query errors were
classified explicitly, never treated as empty successful inventory.
No secret columns, tokens, agent conversations or customer record content were
collected. No create/update/delete/import/publish/export/restore/Entra operation
or SSA environment operation occurred.

Raw authenticated output, four exact before-images and source-bearing form
XML remain private in the session evidence, not in Git or PR comments.
The actual snapshot is `h009-native-snapshot-private.json`, SHA-256
`40310693438856FCC460B5DE5674C2831EC40287F6A9179E012D23F3F7662D17`.
Sanitized per-resource and per-column comparisons are retained separately.
This is actual installed evidence, unlike the historical synthetic
`runtime-integration-readback.json`.

The unchanged H011 `resource-readback.mjs` CLI was executed in **both Core and
enterprise modes against the real snapshot**, within its one-hour freshness
window. Both correctly rejected `Content mismatch: sidebar_genericsidebarlogo`.
Per-resource calls also rejected each of the other three installed resources;
all six optional names are absent. No verifier bypass or timestamp relabeling
was used. Its conservative `offline-only` / `caller-supplied-unverified`
provenance and native/layer/permission non-acceptance are unchanged; authenticated
PAC acquisition is independently documented here, not conferred by the verifier.

## 2. Installed inventory and exact resource delta

| Installed solution | Version | State |
| --- | --- | --- |
| `GenericSidebar` | 1.0.0.0 | Unmanaged |
| `GenericSidebarV2` | 1.0.0.3 | Unmanaged |

Both solutions include all four resources below. Each metadata row reports
**Published / Unmanaged**; HTML and JS are customizable. `versionnumber` is a
Dataverse row version, not a component semantic version. Installed JS contains
the `v2.3.0` marker; no version marker was found in the other three resources.
Candidate JS is 2.8.0 and HTML is 2.17.0.

| Exact installed name | Type | Installed GUID | Bytes | Comparison |
| --- | --- | --- | ---: | --- |
| `sidebar_genericsidebarlogo` | 11 | `98c31835-328f-f011-b4cc-001dd809c7de` | 394 | Different |
| `sidebar_sidebar.html` | 1 | `4812e6a0-4c8f-f011-b4cc-001dd80db62a` | 10546 | Different |
| `sidebar_sidebar.js` | 3 | `73c1e1b8-4c8f-f011-b4cc-001dd80db62a` | 5385 | Different |
| `sidebar_welcome` | 1 | `e0806af3-908d-f011-b4cc-001dd809c74f` | 10860 | Different |

Hashes below use the adopted verifier's UTF-8 BOM/newline normalization for
HTML/JS; SVG is exact bytes. None matches the candidate:

| Name | Installed normalized SHA-256 | Candidate normalized SHA-256 |
| --- | --- | --- |
| `sidebar_genericsidebarlogo` | `3b717beae8ceb7543d6337cbdf28f0564f752aa396a535374aeec70a3fa225da` | `7d02852f9c3d55d995e0357f39d6f73fb25f3eb13dee94d2fd3ca13e8bd89b44` |
| `sidebar_sidebar.html` | `33c40ce5d82438b817990a30859cf581379a614a8b87370100fc43c92f999244` | `696d7cbaa80ae9bc7b8b766f8b3c10bf02b0fc37e95ea022b77e94dbf472c5ec` |
| `sidebar_sidebar.js` | `30837ccbaa15ad8c3ca1d95cb0e46ac691d07835bd66fabf8db413a9ff6501ce` | `c65b907433864b25487c63a3a1f8de0dcdf1b5fb51f7e87af41787e4c17c39b3` |
| `sidebar_welcome` | `9ae15a2967240f36708cc199a85cf17bc4cc2e25fefdab6524f9470349320d8e` | `2d62cc4ed87903b628e92563a1081c2801232d5fdd3107bd957bc633d68a389f` |

Exact raw before-image SHA-256 for HTML is
`cfe217ea8219ac52e521c2c832a903130a257f0f73392061aaec4744bab050e7`;
for JS it is
`441abccc0faf48d926d9d4ad26a190d87a266732a32837dab70b9e3646f3ea33`.
Logo/welcome raw hashes equal their normalized hashes above.

**Identity reconciliation is a deployment gate.** Candidate solution metadata
maps JS to `d2cac84a-f484-f011-b4cc-001dd8099980` and HTML to
`d3801ffd-f584-f011-b4cc-001dd8099980`, different from the installed IDs.
Logo/welcome IDs match. This does not prove Dataverse will create duplicates:
import identity resolution has not been exercised. Do not blindly import the
full archive or assume a name match certifies component/layer reconciliation.
The reviewed deployment plan must preserve existing target IDs/bindings or
explicitly verify the supported import mapping before approval.

All six optional resources are **missing**, including canonical
`sidebar_sso_canvas`:

| Missing exact name | Type | Candidate normalized SHA-256 |
| --- | --- | --- |
| `sidebar_sso_bootstrap` | 3 | `4f3a607ab68cf03344278c00d04699cd3b9c4cc208fc1e194b5ca7d73026ad8e` |
| `sidebar_sso_setup` | 3 | `5b2c61ea11475e83a8c49080f965059411863cb49dd12ea415af0792ebda652e` |
| `sidebar_sso_canvas` | 1 | `1ca0a72a36625aa0941b52d7ab65b4be631052ef26fb77b431eb04d6ef5fb448` |
| `sidebar_sso_canvas_fallback.html` | 1 | `6de9b10ca5bb0ab8109415924a5f526a0a3b4d873a27d3b7ba7e0d71bb5ef89d` |
| `sidebar_sso_config_validator.html` | 1 | `a90125c9f63932efe9eb3d9e03a23855f026e5f165ce2a6406e7168af1ef7098` |
| `vz_AgentSidePanelHTML.html` | 1 | `d19a7d72f62f1d9159f29a4acb0697d21486349149c07daa47ad3ae160d49797` |

The exact legacy resource `rwmcs_vzcopilotcanvas` is also absent. Its name
occurs zero times in the four installed resource contents, inspected Core
solution form XML, configuration main form XML and app sitemap. That is a
bounded reference check, not a tenant-wide search. Do not recreate it.

## 3. Schema, configuration, app and permission findings

An authenticated aggregate count returned **0 visible
`sidebar_genericsidebar` rows**. Individual successful reads confirmed the 13
existing Core columns below; each returned no rows:

`sidebar_genericsidebarid`, `sidebar_title`, `sidebar_default`,
`sidebar_filetype`, `sidebar_instructions`, `sidebar_embedcode`,
`sidebar_iframewidth`, `sidebar_iframeheight`, `sidebar_iframestyle`,
`sidebar_iframeallow`, `sidebar_primarycolor`, `sidebar_textcolor`,
`sidebar_linkcolor`.

Single-column FetchXML validation explicitly rejected **all ten** following
candidate-required Core columns as missing. Proposed definitions come from
the unchanged candidate entity XML; all are optional (`RequiredLevel=none`):

| Missing columns | Candidate type | Maximum length |
| --- | --- | ---: |
| `sidebar_title1`, `sidebar_title2`, `sidebar_title3`, `sidebar_title4` | `nvarchar` | 100 each |
| `sidebar_instructions2`, `sidebar_instructions3`, `sidebar_instructions4` | `ntext` | 500 each |
| `sidebar_embedcode2`, `sidebar_embedcode3`, `sidebar_embedcode4` | `ntext` | 20000 each |

**A resource-only update is not sufficient.** The current renderer selects
these columns; its legacy panel-1 value fallback does not make absent
multi-panel schema valid. Add/reconcile these definitions before enabling the
new renderer. No schema or record changes were made. FetchXML validates column
existence/queryability here, not installed type/length/managed-property parity.
The full existing metadata contract still needs administrative confirmation.

The **whole Core archive**, as opposed to the runtime-required subset, adds
two further columns: `sidebar_defaultstartdate` (DateTime) and
`sidebar_totaldayssincecreated` (integer/calculated). Fresh single-column reads
also explicitly rejected both as missing: **12 missing Core package columns
in total**, ten selected by the renderer. The archive additionally carries the
Canvas App file-type choice and two formula payloads. These are not optional
enterprise schema, and none was installed during inspection.

Optional parent columns `sidebar_sso_enabled` and `sidebar_agentmenutab` are
also explicitly missing. The optional `sidebar_genericsidebaragent` table query
failed with **entity not found in MetadataCache**, not an empty-agent success.
No `Sidebar.%` environment-variable definitions were found. No populated
authentication settings or linked agent references were observed; secret fields
were not queried. These results do not establish the absence of unrelated
agent configurations elsewhere in the tenant.

Installed app `Generic.Sidebar`, unique name `sidebar_GenericSidebar`,
ID `b988216c-396c-42a7-b567-137b7fd2edcd`, reports Active/Unmanaged.
Its documented `appmoduleidunique` component relationship returned two entity
components, two views and sitemap `5f6902db-f58f-f011-b4cb-001dd804126e`.
The sitemap references `sidebar_genericsidebar`.
Existing configuration main form `Information`,
ID `469a1c80-d3aa-4f7f-b44c-8be3827a3ae8`, exposes legacy single-panel fields,
including icon/theme/notes settings. No event handler or canonical/legacy
canvas reference was found in that form. Preserve these existing settings and
bindings when a multi-panel form change is separately reviewed; do not overwrite
the app's Case form or broad form history as an incidental runtime update.
App-wide ribbon/opener execution was not exercised.

The inspecting identity has **System Administrator** and **Basic User** role
memberships. Successful reads prove this inspection path's access, not intended
end-user effective privileges or permission to mutate. Targeted HTML/JS
`msdyn_componentlayer` reads returned no rows; effective layer precedence is
**not established** by that empty result.

No existing static/no-auth parent rows were observed in the inspected table.
Consequently their installed behavioral preservation cannot be demonstrated
here. The source mocks still cover static/no-auth behavior, Core's missing
optional-column fallback and SSO-independent operation. Core can be staged
independently **with its required Core schema**, without installing optional
resources, creating linked agents or configuring Entra.

### Whole-package collateral and outstanding H009 findings

The existing [H009 assessment at PR #26](https://github.com/bradlaw76/Generic.Sidebar/blob/1d1f2a37795365adc198f00c04534badb685a69b/docs/H009_ACCEPTANCE.md)
was consumed, not superseded by a green runtime test. Its following gates remain:

- The candidate Case differential explicitly removes control
  `3ff9a528-dd50-4aca-8f10-2e5ed73513ad`. The newly inspected installed Case XML
  still contains that ID and `MscrmControls.CardFeedContainer.CardFeedContainer`.
  Safe Case merge/order and preserved controls are not certified.
- The candidate app's component list differs from the observed Case/two-view/
  Sidebar/sitemap membership. It includes four settings set false:
  `EnablePowerBIQuickReport`, `msdyn_TimelineCopilotForApps`,
  `msdyn_TimelineCopilotInteractions`, `NewLookOptOut`. Import merge/removal
  semantics, source-specific role-reference mapping and effective layers remain
  unverified. These are outside a narrow resource refresh.
- Exact candidate chart `d621d027-6d92-f011-b4cc-001dd80bcf93`, workflow
  `2c237473-988d-f011-b4cc-001dd809c7de` and connection reference
  `new_sharedcommondataserviceforapps_5c9c4` returned no installed rows.
  The package's default-record cloud flow still has activated metadata
  (`StateCode=1`, `StatusCode=2`), a Dataverse trigger/connection reference and
  actions that write default flags/start dates. Import activation was not
  exercised. Do not bind, enable or assume this automation remains inert;
  separate owner/connection/DLP/privilege and activation approval is required.
- C06 browser-origin isolation remains **NOT RUN / BLOCKED**. The unchanged
  Core raw-HTML path still assigns unsandboxed `srcdoc`; the earlier H009
  linked-agent finding is not cleared by the mock/static-embed compatibility
  suite. Agree a compatible trust/isolation policy with the runtime owners and
  demonstrate host document/Xrm/storage isolation in real-browser/hosted tests.
  Do not silently add an incompatible blanket sandbox or call compatibility
  tests a security certificate. This product gate is separate from the
  development-only cross-spawn finding.

The current full archive is therefore **not recommended for import**.
Local source/package remediation must stay with the existing H004/H007/H009
owners and sole candidate, with a new reviewed hash for any changed bytes.

## 4. Integrity, security and ownership gates

Recomputed archive identities are unchanged:

| Artifact | Exact raw archive SHA-256 |
| --- | --- |
| `GenericSidebar_1_0_0_12.zip` | `C1A5E0EC64A5CF36D664B7DECBE31428A2D4EC6897CD6B6B5DDB9B37EA8CFA79` |
| `GenericSidebarEnterpriseResources_1_0_0.zip` | `AD6A4A113C8BBA5B913FE2ED10C3A53A69084BCCBA4C379F4EC4A706EA77A845` |

The optional archive is a delivery bundle, **not an importable solution**.
The 5097 source/package candidate retains **196 passing cases** (28+44+124)
and all original 182. Exact-head five-check Windows/Ubuntu hosted evidence:
H011 `46983835238`, Core `46983835160`, SSO `46983835182`.
This increment changes documentation only; it does not change manifests,
lockfiles, runtime source or archive bytes. No new mock result is called native
authentication acceptance.

H008 remains gated by active critical
[GHSA-ghv9-86vm-4v8m](https://github.com/advisories/GHSA-ghv9-86vm-4v8m).
The approved registry recheck still reports cross-spawn 7.0.6 / ESLint 10.15.0;
requests for cross-spawn 7.1.2 and ESLint 10.16.0 return E404. Existing ESLint's
`^7.0.6` range supports patched 7.x, so a parent downgrade, new framework or
registry bypass is unnecessary. The existing feed owner must supply a vetted
patched artifact/integrity; then refresh the lock, clean-install, rerun full
Windows/Ubuntu validation and repeat the complete advisory inventory.
No dependency changed, so the existing complete 251-version review remains
the baseline: one active critical and one withdrawn picomatch record.
Exposure is the ESLint development-tool optional inspection/reporting path,
not either deployed web-resource archive. This is not a waiver or clean-audit
claim. See [security disposition](../SECURITY_GUIDE.md#complete-lock-inventory-follow-through).

Historical native backup/export evidence is preserved under the existing H009
owner: all **32 original checksum records** and the **32 subsequent assessment
checksum records** were independently reverified. Both unmanaged exports and the
separately captured Case form remain intact. Export hashes:
`EA861B278E970E3F3081694C05B6463ACDA81878D054CE6D4B269E3DEB5CB403`
(`GenericSidebar`) and
`6E79270503A89D7D71F303FFA89D44A4AC4741C476B88B8D15E95D3451542800`
(`GenericSidebarV2`). All four freshly read resource fingerprints match the
corresponding entries in **both** historical export manifests (eight matches).
This does not certify current full schema/form parity. The old native backup
expired **2026-11-24 18:36:22 as printed, timezone unspecified**; no fresh native
recovery point or restore permission is certified. No backup/export was recreated,
overwritten or copied to an unapproved archival destination.

Source backup `backup/20261202-h004-integrated-runtime` was independently read
back at exact 5097; its complete-history bundle remains SHA-256
`485C004E24E2325BAA4463BB589C08EE956488B8111C79436F756DCBB1EC6A88`.
Earlier refs/bundles and every owner worktree remain preserved. Git backup and
expired native backup evidence are not interchangeable rollback coverage.

Verified ancestry remains **#25 -> #32 -> #33** at `32a2681` -> `5fd174f` ->
`5097cb1`. All remain open drafts without approval decisions; #32 has commented
review history, #25/#33 no approval reviews. No unresolved review thread was
observed. Proposed dispositions remain integrate #25/#32, retain #33 as sole
candidate and #26 as native acceptance owner; supersede duplicate #23/#24/#31
only after owner review, preserving branches/evidence. Nothing was merged,
closed or released.

H112's existing session was contacted with exact 5097/package/CI evidence but
again returned an error, **not an acknowledgement**. Authoritative downstream
[bradlaw76/ContactCenterDirectDeposit#78](https://github.com/bradlaw76/ContactCenterDirectDeposit/pull/78)
remains open at `3d2c3c857eb1d9f54fab001c140ce16d7e6eda40`.
The owner's historical narrow shared-navigation native checks and 33 protected
snapshots belong to that earlier downstream checkpoint, not consolidated 5097.
Blob/app-host errors and cross-record chat continuity remain unproven there.
H111 [bradlaw76/ContactCenterDirectDeposit#81](https://github.com/bradlaw76/ContactCenterDirectDeposit/pull/81)
remains at `2ed6dc1149a634981504e6cf2b2604d651a268fe`. No SSA source or environment
was changed. A durable coordination receipt belongs on the existing H112 PR;
adoption/acknowledgement remains owner-dependent.
Existing [bradlaw76/Power-Platform-vs-code-starter-automation-pipeline#33](https://github.com/bradlaw76/Power-Platform-vs-code-starter-automation-pipeline/issues/33)
remains open with its existing owner; no scheduler or second framework was added.

## 5. Single consolidated deployment authorization request

**Decision requested, not approval inferred:** approve a separately reviewed,
Core-first nonproduction change only after the following gates are satisfied.
No mutation is authorized by this report or the preceding read-only directive.

1. **Target:** confirm the exact environment ID/URL above and its current
   friendly-name/type discrepancy. Do not target the active profile default,
   another tenant, production or SSA.
2. **Recovery prerequisites:** `pac admin list-backups --environment <exact-ID>`
   returned **No backups were found**. This is the observed API result, not a
   universal claim that recovery exists nowhere. The four exact private resource
   before-images are retained, but do not cover schema, configuration, forms,
   layers or environment restore. Require an administrator-verified current
   backup/recovery point, restore ownership/procedure and full affected
   metadata/binding before-images. Creating a backup/export or performing a
   restore needs explicit additional authorization; none was attempted.
3. **Core scope:** approve a plan restricted to the ten missing renderer-required
   optional Core columns in section 3 and four exact Core content replacements
   in section 2, using
   the verified archive/source hashes in section 4. Preserve installed IDs,
   legacy single-panel values, existing schema/settings, app/form/ribbon
   bindings and unrelated components. Confirm full metadata/dependency/layer
   compatibility and import identity resolution first. A target-aware
   schema/resource deployment artifact is **not yet certified**: if a remapped
   package or form change is required, review its exact delta and new hash
   before use. Do not treat this request as blanket permission to import v12,
   overwrite forms, seed records or publish all customizations. If retaining
   the full package, its other two columns, choice/formula changes, chart,
   Case/app/settings/roles and data-writing automation need explicit
   remediation/scope approval and a newly reviewed whole-package delta.
4. **Impact/window:** the renderer/opener change affects all consumers of the
   same logical resources after publication/cache refresh, not just this app.
   Expect sidebar reinitialization and possible loss of in-flight frame/chat
   state. Native rollback must restore the precise previous content/bindings
   and account for schema changes; Git rollback alone is insufficient.
   Reimporting an old unmanaged ZIP does not remove added components, and a
   whole-environment restore loses changes since its recovery point. Neither
   destructive cleanup nor automatic restore is approved.
5. **Native acceptance, separately authorized:** validate real intended-user
   access; legacy one-panel static/no-auth and new two-/four-panel configurations;
   rapid agent/record changes; retained iframe readiness, cleanup, timeout and
   explicit Retry without full refresh; native menus/hyperlinks/buttons;
   wrapped tabs versus popout/zoom; hide/show, popup close, exit and browser
   cache restoration. Re-read all installed bytes after publication with H011.
   Creating test configurations/conversations is a write and is not authorized
   by the current read-only permission. Preserve downstream H111/contextual
   Payment Research; SSA acceptance remains with H112, outside this target.
6. **Optional enterprise stage: defer independently.** All six resources,
   optional schema/table and auth configuration are missing. None is needed for
   Core acceptance. A later enterprise request must explicitly approve exact
   resources, schema/record changes and existing app/agent/identity contract,
   with `sidebar_sso_canvas` only. Real current-user/tenant binding, popup
   allow/cancel/block, invalid redirect, silent/interactive failure/timeout,
   multiple linked agents, stale selection and sign-out tests require their
   own authenticated acceptance. Do not enable SSO, create clients/redirects,
   run seeders or modify Entra under a Core approval.
7. **Security/review gates:** the cross-spawn critical is not waived; obtain
   vetted distribution and rerun validation/audit before security clearance.
   Resolve the separate C06 raw-HTML host-origin isolation gate with compatible
   source remediation and actual browser/hosted proof before native acceptance.
   Preserve #25 -> #32 -> #33 review order and obtain owner approvals; no merge,
   closure, release or change to SSA is included in this request.

Source/package verification succeeded at 5097. Real read-only inventory exposed
an older installed product and exact schema/resource drift. Deployment readiness
remains **conditional**, specifically on native recovery/layer/identity and
package-collateral reconciliation, both security gates and owner approval; installed runtime and
authenticated SSO acceptance have not been claimed.
