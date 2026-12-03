# H009 - final pre-demo custody and presenter rehearsal

December 3, 2026. **Use the installed Contact Center implementation, not PR #33.**
Preserve the scoped Sidebar/demo-dependency freeze through December 11 inclusive.
No tenant-wide freeze, automatic resumption, merge or release authorization.
The [operational identity/hash inventory](evidence/H009-operational-baseline.json)
and [baseline comparison](H009_OPERATIONAL_BASELINE.md) remain authoritative;
no repeated environment inventory or new native operation was needed here.

## Exact source custody - verified locally, not freshly read from tenant

| Evidence | Final disposition |
| --- | --- |
| All 17 installed resource before-images | Exact decoded bytes preserved privately; every archived entry independently hashed against the published raw-hash manifest. Original observation remains `2026-12-03T12:28:49.2637307Z`, not today's preservation time relabeled as fresh acceptance. |
| H112 deployed Core | **Exact source recovered.** `Publish-Navigation.ps1` uses `h112-navigation-dec02/candidate/`, not the adjacent handoff files. Both candidate-subfolder files match raw installed hashes. The public legacy patch applied offline to saved published before-images also reproduces both deployed files after newline normalization. |
| H111's seven generated resources | Existing representative/specialist manifests match all seven installed raw hashes. Published `ce119e3` builders explain composition, dependency hash injection and generated runtime. No owner build rerun. |
| Welcome, picker, canvas, validator | Exact normalized local source in historical `44e042a` / `1db38ce`; those commits were not retrievable from GitHub by SHA in the prior comparison. Local history and source custody remain preserved. |
| Logo / agent-administration helper | Exact installed bytes preserved; logo matches older CRM9. Helper differs from current repository bytes. No unsupported claim of public source identity. |
| Existing 51-file acquisition evidence | All checksum entries reverified without opening a new native session or changing source-owner files. Includes schema/form/configuration presence evidence; no new secrets/customer data collected. |

**Public GitHub alone is not yet a complete byte-for-byte operational rebuild.**
The H112 deployed combination is now reproducible from its public patch **plus
the private saved pre-change base**. That is a closed local source chain, not
proof that the base is published on GitHub. No functionality is currently known
to be irretrievable from the combined existing Git, generated artifacts and
private before-images; public-only recovery is incomplete. Do not copy raw
tenant exports to GitHub or overwrite canonical development source to erase
that distinction.

Private owner-controlled session storage holds
`h009-operational-source-custody-20261203.zip` (17 resources plus custody
manifest), archive SHA-256
`BB8137B90C38462B64D6BCE17D7B428BC7E2E05948CB829F112DCC6F0A0FEB12`;
custody manifest SHA-256
`87A38BD50A30B4A246679634A6767A0B1CECED4D679B070BA9052C27EFACD803`.
Source snapshot SHA-256
`27361A57D46BA2D4968DD985BD8F07899E0666BB311B4FB48E375355FC045F02`.
These are local custody artifacts, **not an importable solution, native backup,
off-device recovery copy or restore test**. Raw resources remain outside Git.

Keep operational protection checkpoint `b2b496a421d40db63ce13752db395aefc714c611`
separate from development runtime `5097cb19cf21715d16489160dabf1af2c186bff5`.
This increment changes engineering verification/docs only, not either runtime.

## Scoped overwrite exposure and owner acknowledgements

| Scope inspected December 3 | Evidence and limit |
| --- | --- |
| H111 | Existing explicit [freeze acknowledgement/custody](https://github.com/bradlaw76/ContactCenterDirectDeposit/pull/81#issuecomment-7378474300) stands. Final queue reconfirmation message reached the existing session but errored; no new attestation invented. |
| H112 | Existing notices delivered. Final explicit acknowledgement request also reached its existing session and errored. **Acknowledgement still missing; owner-dependent blocker.** Error/idle status is not agreement or a queued-task clearance. |
| Visible affected sessions | No other running session in the two inspected workspace lists, apart from this repository-only H009 execution. Several old owners are idle/error; older approval cannot override the freeze. |
| Local/visible cloud automations | Both ready automation providers list zero automations in their visible scopes. Local Send Later disabled. Not account-wide/cloud-tenant proof. |
| GitHub queued/running/waiting work | Zero visible runs across the two affected repositories at inspection. Enabled workflow definitions still exist, including H070 and cloud agents; zero runs is a point-in-time observation, not future dispatch prevention. |
| Windows host | No matching active writer process. `H107-SSA-Worker` is Disabled. `H107-SSA-Monitor` is Ready; its inspected source explicitly disables application dispatch and performs local observation/GitHub instruction ingestion, not tenant writes. The instruction inbox cannot wake an idle owner or grant publication authority. |
| Other controller owners | Existing H100/H107/H009-owner contact attempts returned unknown-chat-owner errors; no fresh acknowledgements or changes to their queues/fences/tasks. No unrelated flow/task disabled. |

**We cannot certify that no external actor or unknown automation can overwrite
the demo.** Known visible paths above show no active protected writer, but an
explicit H112 queue/automation attestation is still required. This is not a
technical lock and no tenant policy was changed.

Owner action: reopen the existing H112 session or contact that owner directly
on [bradlaw76/ContactCenterDirectDeposit#78](https://github.com/bradlaw76/ContactCenterDirectDeposit/pull/78)
and obtain: **"Acknowledged: Contact Center Sidebar/demo-affecting dependencies
are frozen through December 11 inclusive; within my custody no active or queued
deployment, publish retry or automation will change them; earlier approvals will
not auto-resume protected work."** Include any unresolved writer/queue exception
instead of asserting a false all-clear. An ingestion receipt is not that
acknowledgement. No new task scheduler or replacement owner is proposed.

## Minimum recovery protection / concise authorization request

Microsoft's [backup/restore support table](https://learn.microsoft.com/power-platform/admin/backup-restore-environments#supported-retention-period)
explicitly states **Trial (subscription-based): system backup not backed up;
manual backup not supported**. This explains the existing empty backup listing;
it is not fixed by granting a Dataverse publication privilege. The earlier
conditional "one native backup if supported" request is therefore superseded
for this verified environment type. No backup command was attempted.

Existing protection: exact resource custody above; H112's saved published/draft
pre-change pairs and public patch; H111's existing protected snapshots/Hub
before-images; private configuration/schema/form evidence; verified Git bundles
and remote checkpoints. CRM9 exports are **not Contact Center recovery**.
No complete Contact Center solution export is established by these receipts.
No PPAC restore entitlement/operator, full-data recovery, recovery duration,
trial expiry or license availability through December 11 has been verified.
Read/write/publish customization privileges do not establish restore permission.

**Minimum before rehearsal:** retain the working frozen installation, exact
source/configuration custody and owner-reviewed recovery contacts; have the
presenter confirm the trial remains available through the demo; obtain a
separately approved second custody copy and supported solution recovery
artifacts. None of these substitutes for unavailable full-environment recovery.

**Separate authorization requested, not executed:**

> For Contact Center `3516f962-1f69-e81b-8df1-5b52add15d0d`,
> `https://healthconnectcenter.crm.dynamics.com/`,
> organization `23c66f04-0260-ef11-a66d-002248255718`, authorize a named platform
> administrator to confirm current trial expiry/access and recovery-role/support
> limitations read-only, and authorize supported unmanaged exports of the two
> existing solutions **GenericSidebar 1.0.0.11** and
> **GenericSidebarAdmin 1.0.0.1**, without editing solution membership.
> Preserve exports, existing source/config/schema evidence, checksums and
> retrieval instructions in an explicitly owner-approved second storage
> location; verify ZIP integrity/completeness privately. Exports are additive
> recovery artifacts, not a database backup. No secret values, conversations
> or new business-data export. Confirm a presenter-safe window and operator.
> No native backup attempt while Trial, environment conversion, restore/test
> restore, import/upload/publish, schema/config/auth/Entra change or presenter
> interruption. If supported export is unavailable, stop and return the exact
> restriction for a separate decision; no silent substitute.

Full native backup protection would require a separately authorized supported
environment strategy (potentially type/licensing changes), which is outside
the freeze and **not recommended as an unreviewed pre-demo change**. If an owner
requires full recovery assurance, that is an explicit unresolved decision, not
a claim the current resource archive satisfies it. No restoration authority
is requested here.

## Presenter card - installed baseline only

### Access and availability gate

The shared page was read non-disruptively and remains **Microsoft Sign in**.
No authentication or app action occurred. There is no explicitly available
signed-in presenter session, so current interactive scenarios below are
**NOT RUN**, not failed or passed from mocks.

**Exact owner action:** manually complete the existing browser's Microsoft
sign-in/MFA for `https://healthconnectcenter.crm.dynamics.com/`; open the
existing SSA Benefits Management app and approved historical Elena Case with
no unsaved changes; make that tab available and explicitly confirm **"presenter
session is idle and available for read-only rehearsal."** Do not share
credentials/tokens, change agent authentication or create a test record.
Without that confirmation, do not navigate, reload, pop out or take over
another presenter's session.

### Read-only rehearsal, approximately five minutes

| Step | Check / pass condition | Current result |
| --- | --- | --- |
| 1 | Open existing Sidebar; configured panels render without blank shell or unexpected authentication. Do not reconfigure a panel. | NOT RUN - access/availability gate |
| 2 | Select each existing tab; native selection is not intercepted by popout controls. Existing frame/content remains available. | NOT RUN |
| 3 | Review approved static/no-auth embedding without sending a chat message or changing auth. Do not infer agent auth mode merely from static HTML. | NOT RUN |
| 4 | Open SSA Research Hub / Alt+4. Review the saved historical determination/communication; the existing contextual Payment Research experience remains available. No Investigate, task assignment, Save, Send or communication creation. | NOT RUN |
| 5 | Follow existing Case/Contact hyperlinks in the approved read-only flow; return. Do not edit fields, save, change status/owner or trigger command actions. | NOT RUN |
| 6 | Switch between two owner-approved existing records and back. Sidebar stays usable and expected current-record context updates. Observe latency; conversation continuity is not promised. | NOT RUN |
| 7 | Open/close a native menu and an existing benign hyperlink; Sidebar does not cover/intercept controls. | NOT RUN |
| 8 | With presenter permission for a temporary window, pop out an existing panel, select another tab, close/return; tabs and original content remain usable. Close only the rehearsal's popup. | NOT RUN |
| 9 | Note visible error/blank state and elapsed time if any. Stop rather than replay writes, reset auth or publish a fix. | NOT RUN |

Historical H112 December 2 evidence: twelve tab-center clicks at widths
300/500/700, four Case switches (roughly 4.8-7.2 seconds), selected native
Case/Contact/Task links, dashboard/hide-show passed. H111's earlier operational
review and source custody are historical evidence. Neither certifies today's
full checklist, live communication creation or authenticated enterprise SSO.

### Limits, workarounds and recovery choices

- Use the already saved Elena experience; the internal acceptance persona is
  not the customer-facing demonstration. Never rerun investigation or write
  Tasks/appointments/Contact/Case data to manufacture a pass.
- Communication Save remains safety-blocked. Shared Case-update automation can
  create follow-up activities; recipients are not configured. Do not press Save
  or Send; no new Email/SMS or workflow acceptance is claimed.
- Keyboard Enter has historically selected Support when pointer handling
  intercepts a click. Alt+4 opens the existing Hub. Earlier left-edge tab
  advice predates H112's fix; do not describe it as a new verified result.
- Revoked-blob/apphost timeouts remain. A normal **parent** refresh previously
  recovered the Hub; reloading its revoked blob did not. Refresh only after
  the presenter confirms no unsaved work and explicitly agrees; not during
  an active presentation. Do not reset authentication or reconfigure agents.
- If read-only close/reopen or presenter-approved parent refresh does not
  recover, stop the live scenario and use owner-approved existing demo evidence.
  Escalate to the named owner. No pre-demo upload, rollback, restore or import
  is authorized by this card; exact resources are evidence for a later approved
  recovery operation, not a command to execute.
- C06: raw-HTML embeds remain unsandboxed. Tenant configuration access and the
  freeze reduce change opportunity, not browser isolation exposure. Do not run
  untrusted/new embeds, add `allow-scripts allow-same-origin` as a purported
  fix, or sandbox the contextual `webresource:` host indiscriminately.

## Independent development and post-demo recommendation

- Existing H011 preflight now passes **200 tests**: 28 engineering, 48
  Core/package, 124 SSO/renderer/picker; all **198** retained.
- Existing `verify-core-package.ps1` adds opt-in **`-RequireCoreOnly`**.
  It rejects non-Core roots, foreign entities/form sections, collateral
  workflow/app/connection XML and non-resource files. The unchanged actual
  full archive correctly fails first at **Incident root type 1**. Synthetic
  composition-only fixtures exercise rejection without creating a deployable
  artifact. Default parity behavior is preserved.
- Verifier reports explicitly distinguish unassessed composition/C06 and
  `DeploymentAuthorized: false`. A composition pass is not Dataverse schema,
  layer, dependency, browser isolation or import acceptance. This makes the
  package gate executable; it **does not resolve C06**.
- C06 post-demo decision: distinguish untrusted raw HTML from the trusted
  same-origin H111 `webresource:` context contract. Prove an opaque-origin
  sandbox policy for the former in real browser tests, including no parent
  Xrm/DOM/storage access and preserved approved widgets/popout. Separately
  preserve trusted native context. Do not introduce a schema flag/default
  auth change or another renderer without owner agreement on that trust policy.
- Approved feed still E404s cross-spawn 7.1.2 and ESLint 10.16.0. No install,
  registry bypass, downgrade, manifest/lock change or advisory waiver. Existing
  complete locked-inventory review remains applicable, not a new clean audit.
- Both resource packages and development runtime source are unchanged.
  Core SHA-256 `C1A5E0EC64A5CF36D664B7DECBE31428A2D4EC6897CD6B6B5DDB9B37EA8CFA79`;
  optional `AD6A4A113C8BBA5B913FE2ED10C3A53A69084BCCBA4C379F4EC4A706EA77A845`
  remains a delivery archive, not an importable solution.
- After the demo, retain review sequence #25 -> #32 -> #33 and #26 native
  ownership. Reconcile source/build custody into existing review, resolve
  C06/advisory/dependency gates, then locally prepare isolated Core/optional
  packages. Re-authorize recovery and standalone acceptance target before
  mutation. CRM9 upgrade preparation remains suspended; freeze expiry alone
  authorizes no Contact Center change, merge, deployment or release.
