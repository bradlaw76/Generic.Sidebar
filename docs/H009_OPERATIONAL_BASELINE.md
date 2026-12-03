# H009 - protected Contact Center operational baseline

Observed 2026-12-03. **The working installed Contact Center implementation is
the operational baseline, not PR #33.** The owner freezes Generic Sidebar
components and dependencies affecting its demonstration through **December 11,
2026 inclusive**, except an explicitly authorized owner exception.
This is a scoped governance restriction, not a technical tenant lock or a
tenant-wide development freeze. Expiry does not authorize deployment.

No new H-number, implementation, scheduler, tenant mutation, native backup,
solution export/import, publication, authentication change or presenter
interaction was performed in this reconciliation. CRM9 deployment preparation
and environment-specific upgrade construction remain suspended.

**Final pre-demo follow-through:** [source custody, concise recovery request
and presenter card](H009_PREDEMO_REHEARSAL.md) correct the H112 source-path
ambiguity below: the deployment's **`candidate/` subfolder exactly matches
installed bytes**, and its public patch plus private before-images reconstruct
them. Adjacent handoff files are not the deployed candidate. The same follow-up
confirms Microsoft's current trial backup restriction: neither system nor
manual backups are supported for SubscriptionBasedTrial. The conditional
native-backup request in this historical baseline is superseded, not executed.
H112 acknowledgement and live presenter availability remain owner-dependent.

## 1. Authoritative environment roles

| Role | Verified identity | Current type | Decision |
| --- | --- | --- | --- |
| Operational development baseline and downstream H111/H112 consumer | **Contact Center**, `3516f962-1f69-e81b-8df1-5b52add15d0d`, `https://healthconnectcenter.crm.dynamics.com/`, organization `23c66f04-0260-ef11-a66d-002248255718` | SubscriptionBasedTrial | Preserve installed implementation. Repository-only development during freeze; no pre-demo tenant changes without exception. |
| Future standalone product acceptance | **Brad - Generic Sidebar**, `be1878e4-0b53-e7ab-89df-87688979ac97`, `https://generic-sidebar.crm9.dynamics.com/`, organization `85081f6e-a08e-f011-a701-001dd8025207` | Sandbox | Older installation, not authoritative development. Retain historical H009 evidence; no current deployment preparation/authorization. |
| Consolidated source candidate | Generic Sidebar draft [PR #33](https://github.com/bradlaw76/Generic.Sidebar/pull/33), runtime `5097cb19cf21715d16489160dabf1af2c186bff5`, readiness documentation `00167e0691c0ca265a2cce902db4857d2da78305` | Local/GitHub, not an installed environment | Separate checkpoint; additional tests or a later commit do not establish native superiority. |

Existing PAC public-cloud profile 4 authenticated the exact Contact Center
ID/URL/organization before explicit-target reads. Original active profile 9
was restored in `finally`. The initial access denial under profile 9 was a
wrong-profile authorization failure, not evidence that Contact Center was
unavailable. Current administrative type was separately read for both targets.
No new login, credential export or default-environment routing was created.

## 2. Installed evidence and three-way comparison

Installed unmanaged solutions are **GenericSidebar 1.0.0.11** and
**GenericSidebarAdmin 1.0.0.1**. CRM9 instead has GenericSidebar 1.0.0.0 and
GenericSidebarV2 1.0.0.3. Published metadata, raw resource content and exact
identities were read; the [sanitized hash manifest](evidence/H009-operational-baseline.json)
keeps raw hashes separate from H011-normalized text hashes.
Row versions are not semantic versions. Metadata dates below use PAC's display
timezone, which was not established; they must not be relabeled UTC.

| Resource | Installed header / metadata modification | Reconciliation |
| --- | --- | --- |
| `sidebar_sidebar.js` | 2.2.0 header, later inline 2.5.0 tracking note; Dec 2 10:45 AM | Exact raw SHA matches H112's narrow published recovery receipt; do not rank this mixed header against candidate 2.8.0. |
| `sidebar_sidebar.html` | 2.15.5; Dec 2 10:45 AM | Exact raw SHA matches H112 receipt; candidate 2.17.0 differs. |
| `sidebar_welcome` | 1.3.0; Aug 6 4:13 PM | Installed administration guide and right-side agent dock differ from candidate. Exact normalized local historical source preserved. |
| `sidebar_genericsidebarlogo` | Dec 13, 2025 9:44 AM | Same bytes as older CRM9, different from candidate. |
| `sidebar_GenericSidebarAgent` | Dec 13, 2025 9:44 AM | Existing auxiliary agent-administration HTML, separately inventoried; not one of the four Core runtime replacement resources. Raw bytes differ from repository helper. |
| `vz_AgentSidePanelHTML.html` | 2.1.2; July 23 8:53 PM | Existing Dataverse agent picker, nested/opener Xrm resolution, active-agent filtering, dedicated chat/back mode and static embed path. Legacy canvas reference remains in this installed source. |
| `sidebar_sso_bootstrap.js`, `sidebar_sso_setup.js` | 1.0.0; Aug 6 11:05 AM | Installed **suffixed** names; normalized source matches existing remote SSO history `4a7907497d02d660691e56375e7ebd7c556d9610`. |
| `sidebar_sso_canvas.html`, `sidebar_sso_config_validator.html` | 2.0.0 / 2.0.1; Aug 6 11:05 AM | Existing optional implementation, not PR #33's corrected canonical redirect contract. |
| `ssacc_/ssa/h111/ssa_research_hub.html` | Dec 2 9:05 PM | Owner's later Hub publication; raw hash independently matches H111 custody receipt. Not an optional Sidebar SSO dependency. |

The canonical **unsuffixed** `sidebar_sso_bootstrap`, `sidebar_sso_setup` and
`sidebar_sso_canvas` are absent in the exact-name inventory; installed aliases
must not be silently substituted. Fallback `sidebar_sso_canvas_fallback.html`
is absent. The obsolete `rwmcs_vzcopilotcanvas` resource was not returned, but
the installed picker **does still reference it**. Never recreate it. During
the freeze preserve working static/no-auth paths; do not change redirects,
authentication or routing to repair an unexercised optional path.

### Configuration, schema and application bindings

- Four visible parent configurations; shared-default SSA Agent Support has
  agent menu slot 1 and four active linked agents, one configured default.
  Seven active linked-agent rows across visible parent configurations contain
  static embed content. Presence is not interactive acceptance or a claim that
  every configured agent is no-authentication.
- Existing slot 4 points to
  `webresource:ssacc_/ssa/h111/ssa_research_hub.html`. H111 owns its contextual
  agent implementation; the generic picker must not be substituted for it.
- All ten renderer-required upgrade columns missing from CRM9 are queryable
  here: `sidebar_title1`, `sidebar_title2`, `sidebar_instructions2`,
  `sidebar_embedcode2`, `sidebar_title3`, `sidebar_instructions3`,
  `sidebar_embedcode3`, `sidebar_title4`, `sidebar_instructions4`,
  `sidebar_embedcode4`. The other two package columns,
  `sidebar_defaultstartdate` and `sidebar_totaldayssincecreated`, are ancillary
  Core fields, not optional enterprise prerequisites, and also exist.
- Optional `sidebar_sso_enabled` and agent-menu `sidebar_agentmenutab` exist.
  Read-only presence filters returned no SSO-enabled parent and no parent with
  the inspected client/tenant configuration values populated; no secret values
  were retrieved. This does not inspect Entra or certify all agents' auth modes.
- Generic.Sidebar, SSA Benefits Management, SSA Payment Research Operations
  and DDS Case Review Demonstration apps exist. Six captured form definitions
  include `Generic_OpenSidebar`, the Sidebar library and
  `SSAResearchHubForm.onLoad`. This is binding evidence, not proof that each
  presenter's current app/form or effective layer was interactively exercised.

### Functionality disposition

| Capability | Contact Center operational installation | Older CRM9 | PR #33 candidate |
| --- | --- | --- | --- |
| Core / multi-panel / linked picker | Installed schema, populated configuration and renderer; owner reports working | Older Core; ten required columns and optional child table absent; no visible parent configs | Local regressions; not installed/native accepted |
| Static embedding / no-auth agents | Existing configured static paths and source support; current behavior owner-dependent | No configured experience established | Executable fixture coverage; no optional SSO required |
| Enterprise SSO | Suffixed resources installed, parent enabled/config-presence checks empty; legacy picker route remains | Optional resources absent | Canonical redirect/init/race/timeout corrections locally tested; authenticated acceptance NOT RUN |
| Contextual Payment Research | Owned H111 Hub, contracts, runtime, workspace and form hosts installed; later Dec 2 owner publication | Not inventoried as a consuming experience | Existing `webresource:` integration contract characterized; H111 app not copied into product |
| Shared navigation / tab and popout boundaries | Exact Dec 2 H112 deployed bytes; historical native results below | Earlier Core, not H112 acceptance | Selectively integrated H112 plus additional local recovery/cleanup corrections |
| Iframe lifecycle / record handoff | H112 retention and H111-owned context provider; continuity and platform timeout limits remain | Not accepted | Generation, cleanup, timeout/retry and retained-frame fixtures; no native superiority claim |

Both unchanged H011 CLI modes rejected the actual Contact Center capture
within the one-hour freshness window, first at logo content mismatch.
All four canonical Core hashes differ from the candidate. Strict optional
identity checks also fail for aliases/missing names. This is expected drift,
not a failed Contact Center demo. Neither a synthetic passing inventory nor
the verifier's conservative offline provenance certifies native acceptance.

## 3. Installed improvements and source custody

1. **Exact installed Core combination is not reconciled into the canonical
   product files.** H112's public
   [deployment/patch receipt](https://github.com/bradlaw76/ContactCenterDirectDeposit/pull/78#issuecomment-7351294846)
   records the matching full output hashes. Final follow-through resolved the
   exact source: deployment uses the `candidate/` subfolder; those files match
   installed raw bytes. The adjacent handoff files differ. The public legacy
   patch applied to private published before-images reconstructs both deployed
   resources after newline normalization. Private base plus public patch is
   complete local provenance, not proof the entire base is on GitHub.
2. **Installed welcome, picker, canvas and validator source matches local
   historical Git checkpoints**, respectively `44e042a` / `1db38ce`; those
   commits were not retrievable from GitHub by SHA during reconciliation.
   The exact local product source and complete-history backups are recovery
   evidence, not proof it is all published. Recover/review these known source
   revisions after the demo; do not publish raw tenant exports or accidentally
   push unrelated historical private content merely to close a provenance gap.
3. **H111 is separately owned downstream functionality**, not a competing Core.
   Source revision `ce119e39ca4453d1ccfe3031570178b5f19efa5b`, execution checkpoint
   `470c52e7ce63cdc892f2f00acf8828c1850da63d` and documentation-only freeze commit
   `6466b7a417653cc8dd9fef6de0bc9a1d64350ec3` are on
   [bradlaw76/ContactCenterDirectDeposit#81](https://github.com/bradlaw76/ContactCenterDirectDeposit/pull/81).
   Form-host/contracts/payment-form-host source matches normalized installed
   bytes. The existing `h111-build-representative.js` composes Hub HTML from
   template, preserved knowledge, contracts, contextual chat, communication and
   controller source; `h111-build-specialist.js` bundles workspace chat, injects
   dependency hashes and generates runtime queries/IDs. These builders and
   integration source are unchanged from public `ce119e3`. **All seven existing
   generated-manifest resource hashes exactly match current installed bytes.**
   Same-named source-template differences are therefore not evidence of lost
   H111 code. No owner build, deployment or business operation was rerun.
4. No installed-only patch was blindly applied to PR #33. Two new public-runtime
   characterization cases preserve the H111 `webresource:` slot beside the
   linked picker and static/no-auth/contextual frame retention through
   tab/popout recovery. Existing configured slot titles are intentionally
   retained when linked-agent content replaces that slot.

## 4. Demo readiness checklist - no disruptive replay

**No fresh end-to-end pass is claimed.** The supplied browser is at Microsoft
sign-in, not an authenticated app. No login, presenter takeover or replay was
attempted. Historical Dec 2 H112/H111 results are labeled separately.

| Scenario | Current status | Evidence / safe acceptance boundary |
| --- | --- | --- |
| Correct target, installed Core/Hub bytes and schema presence | **Passed - read-only inventory only** | Exact authenticated identity and source/hash checks; not rendered interaction |
| Sidebar opens and configured panels load | **Owner-dependent** | Working baseline reported by owner; historical H112 hide/show passed |
| Static and no-auth agents | **Not tested interactively** | Configuration/source presence and local characterization only |
| H111 Payment Research contextual agent | **Owner-dependent** | Matching Hub/form-host custody; historical owner acceptance, no new investigation or message |
| Case/Contact links, hyperlinks/buttons and native menus | **Not tested now** | Historical H112 link/dashboard checks passed; no new native-menu assertion |
| Record switching and contextual handoff | **Not tested now** | H112 historical four-Case switching passed, roughly 4.8-7.2s; cross-record conversation continuity unproven |
| Tab selection | **Not tested now** | H112 historical 12 tab-center clicks at widths 300/500/700 passed; retain owner-reported keyboard workaround |
| Popout, close/return and iframe cleanup | **Not tested now** | Source/local fixture coverage; no current presenter replay |
| Authenticated enterprise SSO | **Not tested / outside demo change scope** | No parent explicitly enabled in inspected presence filter; do not turn it on |
| Environment-level recoverability | **Not verified** | Existing-backup listing empty; component before-images are not a full native recovery point |

Safe presenter review requires owner coordination and the existing signed-in
presenter session. Use the existing **SSA Research Hub / Alt+4** entry and
historical **Elena** customer-facing scenario, not the internal acceptance
persona. Review the saved determination/communication; do not investigate,
edit/save Contact/Case data, create activities, send Email/SMS or trigger flows.
Communication Save is intentionally safety-blocked: shared Case-update
automation can create Tasks/appointment, and recipients are not configured.

Known limitations/workarounds: keyboard Enter can select Support where the
shared pane intercepts pointer input; earlier left-edge tab advice predates the
H112 fix. Revoked-blob/apphost timeouts remain platform risks. H111 previously
recovered a revoked Hub by a normal **parent** refresh, not reloading its blob;
this is historical operator guidance, **not permission to interrupt a demo**.
Coordinate any refresh with the presenter. Do not claim chat continuity,
communication creation or authenticated SSO acceptance from local mocks.

## 5. Existing recovery custody and separate authorization

- Current exact-target native backup listing returned **no backups visible to
  this caller**. No new backup/export/restore was executed. Type is trial;
  supported backup availability and recovery permissions need an operator
  determination, not an assumption that Sandbox operations apply.
- Private authenticated resource snapshots, source-bearing form definitions,
  non-secret presence reads and 51-file SHA-256 manifest are preserved in
  owner-controlled session storage. They exclude secret values/tokens and are
  not uploaded to GitHub. Selected source before-images are component recovery
  evidence, not an environment backup or a tested restore.
- H112 preserves pre-change JS/HTML resource before-images, its earlier
  protection manifest and public publish receipt. H111's acknowledged
  [custody handoff](https://github.com/bradlaw76/ContactCenterDirectDeposit/pull/81#issuecomment-7378474300)
  identifies existing private protected snapshots and Hub before-images.
  No downstream owner files were edited or copied into a candidate.
- H112's existing published/draft before-images were identity-checked, decoded
  and hashed: JS 15,196 bytes,
  `e1b31aab7ea76049907f121257fd9bccfaf9fafb2867fe7c978bbc850ae396d7`;
  HTML 29,566 bytes,
  `6a9ebad8de2135f5781aad590da2558321194f328ae11279dcffeb8843527d52`.
  Draft/published bytes match within each saved before-image. These are
  **pre-H112** component artifacts, not automatic rollback choices for the
  currently working demo; restoring them could remove navigation fixes.
- Product remote backups remain at `5097cb1` and `00167e0`; their verified
  complete-history bundles remain private. CRM9 historical exports/expired
  native backup evidence are retained but are **not Contact Center rollback**.

**Superseded request, never executed:** the earlier conditional native-backup
request is not actionable for this trial type. Microsoft's current support
table excludes both system/manual backup for subscription-based trials.
The [final minimum recovery authorization request](H009_PREDEMO_REHEARSAL.md#minimum-recovery-protection--concise-authorization-request)
instead proposes owner-approved supported solution exports and a second private
custody location, with read-only administrator confirmation of trial access,
expiry and recovery-role limitations. No export, native backup, conversion or
restore is authorized by that request or by the freeze's expiration.

## 6. Independent engineering, remaining gates and post-demo sequence

The original 196 regressions remain intact; full adopted H011 preflight passes
**198 cases: 28 engineering + 46 Core/package + 124 SSO/renderer/picker**,
including the two characterization cases. Lint, schema, pinned skills and
source/package contracts pass. No production resource, dependency lock or
package changed. Exact archive hashes remain Core
`C1A5E0EC64A5CF36D664B7DECBE31428A2D4EC6897CD6B6B5DDB9B37EA8CFA79`
and optional delivery
`AD6A4A113C8BBA5B913FE2ED10C3A53A69084BCCBA4C379F4EC4A706EA77A845`.
The optional archive is not an importable solution. Exact-head hosted and Git
backup publication receipts belong on the existing PR #33, not in this
immutable installed capture.
All **17** published resource fingerprints (nine present canonical-plan/alias
resources, seven H111 dependencies and one administration helper) are checked
against the actual capture; source-bearing exports stay private.

H008 rechecked the approved feed: cross-spawn 7.1.2 and compatible ESLint
10.16.0 still return E404. Existing ESLint 10.15.0 already permits patched 7.x.
GHSA-ghv9-86vm-4v8m remains an unwaived critical **development-tool** gate in
optional inspection/reporting paths, absent from deployed resource archives.
No registry/TLS/Git-install bypass, unsupported downgrade or clean-audit claim.
After approved distribution is available: update supported lock resolution,
restore, review the entire lock inventory and rerun tests on both platforms.

C06 unsandboxed raw HTML and whole-package collateral gates remain open:
unrelated Case/CardFeed/application changes, activated default-record flow and
connection reference must not ride into a Core-only update. No broad solution
is certified by current package parity, and no new environment-specific upgrade
artifact is constructed against the wrong baseline.

Post-demo, with fresh explicit owner authority:

1. Close exact installed source/build provenance with H111/H112; recover
   relevant local historical product improvements into the existing review
   chain, not a replacement implementation. Preserve separate installed and
   candidate checkpoints.
2. Retain proposed integration **#25 -> #32 -> #33** after review. Keep #26
   native owner; proposed supersession of #23/#24/#31 preserves evidence and
   requires review. No merge or closure has occurred.
3. Resolve C06 compatibility/security policy without breaking H111's supported
   parent/context contract. Construct and inspect isolated Core/optional
   candidates locally, excluding collateral apps/flows/components; do not
   silently rename installed optional aliases.
4. Re-authorize the standalone acceptance target and its recovery protection
   before any schema/import/resource write. Prove static/no-auth/Core-only
   independence, then separately accept enterprise SSO with real identity.
5. Contact Center continues as the operational development reference, but any
   subsequent update still needs an explicit target-specific owner approval
   and presenter-safe window. The freeze's end grants no automatic permission.

### Coordination receipts

- [Scoped owner registry notice](https://github.com/bradlaw76/Generic.Sidebar/issues/21#issuecomment-7378316385).
- [H111 freeze notice](https://github.com/bradlaw76/ContactCenterDirectDeposit/pull/81#issuecomment-7378315588)
  and [explicit acknowledgement/custody](https://github.com/bradlaw76/ContactCenterDirectDeposit/pull/81#issuecomment-7378474300).
  H111 stopped live work; earlier bounded communication authorization expires
  before freeze end and cannot authorize automatic resumption.
- [H112 freeze notice](https://github.com/bradlaw76/ContactCenterDirectDeposit/pull/78#issuecomment-7378314835);
  direct session returned an error. Durable notice delivered, acknowledgement
  **not received**; do not invent consent or alter its branch/environment.
- Upstream Automation Pipeline Issue #33 remains with its existing owner;
  that limitation must not introduce another queue/scheduler or block local
  product reconciliation.
