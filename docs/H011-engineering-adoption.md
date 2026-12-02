# H011-GSB engineering checkpoint

**2026-12-02, 12:10 Eastern (EST). Repository: bradlaw76/Generic.Sidebar.**
Repository increment implemented; **the full H011 assignment is not Done**.
No tenant operation, merge, release, environment authentication or deployment
was attempted. No native Dynamics acceptance is claimed.
Draft: [Generic.Sidebar PR32](https://github.com/bradlaw76/Generic.Sidebar/pull/32).
Implementation checkpoint: `5d1998d109691952daef8d34c2c9a4e7fa0ba5d7`.
Shared capability/lesson review:
[Automation issue33](https://github.com/bradlaw76/Power-Platform-vs-code-starter-automation-pipeline/issues/33).

## Delivered and reproducible

- Isolated `engineering/h011-framework-adoption`, stacked on H004 PR25 at
  `32a2681207a8eb4491fe802059fc26bd1ec1fb42`. Main observed at
  `fbea9245a3e64a0fb11a009c7482e93a200ebe97`; original dirty workspace at
  `7e09de74e7fa0d4ac7199a47f3fad650980c1bbf` remains untouched.
- [Enterprise source/delivery contract](../scripts/engineering/enterprise-contract.mjs):
  missing literal script/canvas dependencies, duplicate logical names, path
  escape, stale ZIP bytes, wrong metadata, tampered hashes and extra/missing
  delivery entries fail explicitly. Existing six-resource/eight-file optional
  bundle verified independently against source. It is not a solution ZIP.
- [Fixed-command preflight](../scripts/engineering/preflight.mjs) reuses the
  existing runtime/schema and Core package verifiers and existing test suites.
  No new package, worker, service, recurring process or automatic retry.
- [External adapter](../scripts/engineering/framework.ps1) validates a clean
  exact runtime revision and canonical LF lesson bytes before using upstream
  APIs with isolated Python. New state only; no source synchronization.
- Existing constitution, `.specify` scripts and Speckit agents preserved.
  [Incremental spec/plan/tasks](../specs/011-engineering-adoption/spec.md)
  trace requirements to tests without reformatting mature workstreams.
- [Governance mirror](work-items/H-REGISTRY.md) links the authoritative issue;
  no new allocator, lease reclamation or H-number renumbering.

```powershell
# In the H011 worktree, after restoring existing lockfiles if necessary:
npm ci --ignore-scripts
npm --prefix tests ci --ignore-scripts
node scripts/engineering/preflight.mjs check
node scripts/engineering/preflight.mjs status
node scripts/engineering/preflight.mjs mobile-status

# Use an external clean checkout of Automation at the exact pinned revision.
# Do not auto-update, bootstrap the starter, or use a shared existing state path.
$runtime = 'C:\Engineering\automation-pinned'
$state = 'C:\Engineering\gsb-h011-state'
.\scripts\engineering\framework.ps1 -RuntimeRoot $runtime -StateRoot $state -Action Initialize
.\scripts\engineering\framework.ps1 -RuntimeRoot $runtime -StateRoot $state -Action Lessons
```

`Initialize` writes external state and refuses existing directories. `Lessons`
pins/loads the upstream catalog through its APIs. `QueueNext` also writes
external reports; it is **not read-only**, refuses configured Spec Kit sync,
and must not be used to claim/reclaim another executor's tasks.

## Verified upstream reconciliation

All revisions were inspected, not inferred from PR titles. Full adopted
revision pins are in [the lock](../config/engineering-frameworks.json).
Open PR test-merge SHAs are not treated as merged capabilities.

| Repository / PR | State | Exact head or merged commit |
|---|---|---|
| Starter 17 | Open | `e086d8366ffdb4b1a8c28a82c7d5b37e2f9d6eb2` |
| Starter 19 | Open; overlapping ancestry incorporated by 22 | `4cc9d4f5632ec890804a9ea001d77b59254c471f` |
| Starter 20 | Open; overlapping ancestry incorporated by 22 | `6f28378fccb1908124da31e46ce33fa251e0157f` |
| Starter 21 | Open; overlapping ancestry incorporated by 22 | `af539620918da341a135a372c9a2df72f0fb8c17` |
| Starter 22 | Merged | `f75f0d726103873e4d08839ce394492d96bf3728` |
| Starter 23 | Open; rc2 Choice/API readback corrections unavailable in 22 | `8b49579da4ecead9a874ca3e891553edc6e89669` |
| Automation 25 | Merged | `a0450ab510725be949667e52fa9963ee013e7fbd` |
| Automation 26 | Merged | `a23096ec27de9bc1035b690dc9d49268a408d059` |
| Automation 27 | Merged | `3ee7896dc649b780852a85f47d23acc8cd7f0119` |
| Automation 28 | Open | `b9f92a70e471610e2b2fafcbdce986d21120ca6c` |
| Automation 29 | Open | `62c5243c3cb690d99f5c61b7f8c937c866b9d8ab` |
| Automation 30 | Merged | `c677bfd9e5cbbb88baab582e4edd068b0b6979c7` |
| Automation 31 | Open | `a51c380cbac215282d30ee4df4e9e2fa71d9d6ce` |
| Automation 32 | Draft; mixed-capability mobile pilot, not installed | `77ea7fa306fccd61bb0793dc7d6e844a5237312e` |
| Standards 2 | Merged | `ce7318bb150aaf011b192f14839c6b8234ba6bd6` |
| Standards 3 | Draft | `c01efec734ef857705c28e28602a0b4f26468478` |
| Standards 5 | Open | `bb2fde173b5d7f31e5978b2cd3ca03c1192c1b21` |

Repository names: `bradlaw76/power-platform-vscode-starter`,
`bradlaw76/Power-Platform-vs-code-starter-automation-pipeline`,
`bradlaw76/Work-items-standards-`. Standards main is
`78ed980bcf278fe13d4d43d0b3f35468fd943181`.

Starter22 consolidates PR16/18/19/20/21 ancestry; do not stack all open PRs.
Profile 1.6 / contract 1.10.0 recognizes runtime 0.2.1 and 0.2.2rc1.
Its prereq script initializes telemetry and assumes starter prerequisites:
not an appropriate unmodified Sidebar bootstrap. Environment/auth discovery
and native capability certification were not executed.

Automation main is **0.2.2rc1**, Python >=3.11, no mandatory runtime packages;
optional browser Playwright >=1.56,<2; setuptools >=68 for building. No stable
release was verified. We executed only isolated init and lesson APIs, not
workers, tenant executors, checkpoint restore, or sustained execution.

The three Brad-owned framework trees have no verified license grant; no code
was vendored. Owner-requested external local evaluation is not a portable
redistribution license. Generic.Sidebar's existing LICENSE is also not a usable
license grant. Distribution licensing requires owner resolution.

Spec Kit stable **v1.4.7**, `d368e78c2a790f0312b09ec599edde34404a1b1d`,
is MIT; main `e43b5315c06a8ce4ddd0e4b8d992a7498050b4fc` is **1.4.8.dev0**,
not stable 1.4.8. The Python >=3.11 CLI adds Typer/Click/Rich/MCP/Pydantic and
other dependencies; it was not installed or used to reinitialize this project.
The existing projection's original provenance is not retroactively certified.

## Selected skills and actual use

Only Matt Pocock **v1.3.2**, commit
`d1478fcb140db0b93c0c8df17bcfd311844749d0`, was copied, not moving main
`fe3b143d813e0d9f0b22531e4e4c5f239745d643`.
MIT notice retained in [third-party license](../THIRD_PARTY_NOTICES/matt-pocock-skills-LICENSE).
No npm/plugin installer, shell helper, or conditional skill dependency was run.
Preflight checks all five Git blob pins with canonical LF normalization, so
Git's Windows checkout conversion is not mistaken for an upstream update.

| Installed discovery path | Upstream Git blob |
|---|---|
| `.github/skills/diagnosing-bugs/SKILL.md` | `d039541ddd1c46e6ddbd662fe99d49b686fc5e12` |
| `.github/skills/tdd/SKILL.md` | `01eadaa34e7c9a63a67d6dc3cce1cc81b0e49985` |
| `.github/skills/tdd/tests.md` | `7ab86479f925a1f9e8ba680af33cb3b12e015381` |
| `.github/skills/tdd/mocking.md` | `71cbfee674d93244ce81d1830b930ca9a69200bd` |

The frontmatter names are `diagnosing-bugs` and `tdd`. Copilot workspace skill
discovery can load those entrypoints in a refreshed session; current-session
tool registration is not asserted. The verified fallback is reading the exact
local Markdown and applying its guidance, as done here. Other architectures,
handoff and code-review skills were not blindly installed.

Actual public seam: `verifyEnterpriseContract(root, inventory, bundlePath)`.
The focused unquoted-HTML-script test was added alone and run:

```text
node --test --test-name-pattern='unquoted HTML' tests\engineering\enterprise-contract.test.mjs
Before: Missing expected exception. (1 failed)
After minimal source-extraction fix: 1 passed
Then complete engineering set: 12 passed
```

The tight diagnosis distinguishes (1) quote-only extraction, (2) manifest
completeness, and (3) source/bundle drift. The fixture changed only script quoting;
it isolated extraction. Initial bulk gate tests were regression-first but are
not represented as strict one-test-at-a-time TDD. Real SSO/navigation cannot be
diagnosed to completion by this local seam.

## Lessons retrieval, capture and execution evidence

Source: upstream `demo_builder/resources/lessons.json`, catalog 1.1.4.
Canonical LF file SHA256:
`1ea6ce47bb5694567f6f7ef7e6d2c0e48d3166198e429850790e018e7e9464de`.
Actual upstream `pin_lessons` / `load_lessons` returned canonical-object digest:
`8f9f5d5d71b75fc9249101672cbe4b7833b7e2e9d56a32cd2bd238c89ed70ab2`.
These are different hash contracts, not interchangeable.

Retrieved/applied L006 (preserve standard/owner surfaces), L007 (bounded checks),
L008/L009 (recovery and ownership), L015 (acknowledged writes), L031
(transitive dependencies). Capture is a reviewed upstream contribution, not
an automatic append to an unreviewed consumer lessons database.

- Root-cause/remediation lesson: literal dependency extraction must handle actual
  executable reference forms; static embed success cannot prove optional SSO
  dependency installation. Regression includes legacy/missing canvas and valid
  unquoted scripts. Source/bundle hashes reject stale self-consistent deliveries.
- Adapter integration found two concrete consumer mistakes: raw checkout hashes
  differed under Git CRLF conversion; the real upstream workspace marker is
  `.demo-workspace.json`, not `workspace.json`. Corrected and reran actual APIs.
- Tests: **12 engineering + 44 Core/package + 67 SSO = 123 cases** passing;
  existing ESLint, static schema/runtime gate, four-resource Core ZIP/source
  parity and enterprise bundle/source verification pass. Local Windows,
  Node 22.23.5, Python 3.14.10; SSO declares Node24, so local compatibility is
  not a substitute for the added Windows/Ubuntu Node24 hosted workflow.
- Initial omitted optional npm dependencies made Rollup unavailable; restored
  the unchanged lock normally (lifecycle scripts still disabled). No lock or
  dependency upgrade. Install warnings reported 14 root / 13 SSO vulnerabilities;
  independent `npm audit` then returned registry HTTP400. No clean audit claim.
- External framework Initialize/Lessons pass. Existing-state initialization and
  source-contained state requests correctly fail. QueueNext correctly blocks
  the empty assess contract; it was not retried unchanged or bypassed.
- Full local preflight and focused follow-up output retained in session evidence;
  hosted CI results and immutable implementation SHA belong to the PR receipt.
- First Ubuntu Node24 run exposed a cold-PowerShell package integration case
  taking 5.67s against Vitest's default 5s timeout (43/44 Core cases passed).
  The H011 runner now supplies a fixed 15s Core integration budget and a 180s
  limit per command; no assertions, runtime behavior, owner test files or
  functional performance thresholds changed. No unchanged workflow rerun.

## Existing workstreams, recovery and remaining gates

H004 PR25, H007 PR24/31, H008 PR23, H009 PR26 and H010 PR27-30 remain open,
unmerged and owned by existing executors. The separate local H112 navigation
worktree already contains `81939028e89cc8dcebf01367b1fc76aa7c3aa346`;
it was not cherry-picked, edited, released, or claimed as H011 implementation.
Native menus, click interception, blank Case navigation, context disposal and
revoked blobs remain that runtime/downstream handoff plus H009 acceptance.
Legacy canvas dependency is a shared installation/integration concern; existing
H004 SSO code is reused, not replaced. Contextual agents still require native proof.

SSA H109 recovery exists in open `bradlaw76/ContactCenterDirectDeposit#78`,
not a completed generic framework adoption. Its moving head changed during
reconciliation; no copied transcript or operational data is required here.
FOIA H014 adoption could not be verified in bounded remote searches; the
suggestively named branch at `a68eece029f42ab6f5bc242c3c1f3241b8912ea0`
contained only README. FOIA PR14 is H004, not H014.

Recovery: original tracked binary patch and nonignored untracked copies are
outside source in session `h011-recovery`. Full-history baseline Git bundle
verified; SHA256 `F789412382D4E3220793BF598853F6B71D26973FCC6605E7201081A3E7A5FB0A`.
Tracked patch SHA256
`1B9B5D1323304E7F40A8B0C1CFB8C5E5A20F52160A941A5465CB1A02DD0A1FC2`.
These are local recoverable checkpoints, not remote backups of private dirty
files and not tenant backups. Restore only to a new destination; never reset
or overwrite another writer. No deployment lock was acquired or released.

Remaining:

1. Upstream generic local-command task intake is not verified: no `task add`
   CLI; empty assessment cannot express H011 tasks safely. Do not invent
   tasks.json records or fork the scheduler. Coordinate upstream fix/review.
2. Full starter installation, stable runtime certification and distribution
   licensing remain unresolved. rc2/open PRs are not adopted.
3. Mobile32 is draft/mixed-capability. Only its inspected status envelope is
   projected; no integration server, relay or remote-control infrastructure.
   No full nested review schema is claimed (`review: null`).
4. H009 needs a fresh identity/environment/presenter check and exact narrow
   approval before tenant operations. The supplied sandbox identity was not
   contacted or reverified because no environment operation was authorized.
   Do not reuse expired November backups.
5. Review/merge and any tenant change require owner involvement; continuing
   repository tests, evidence publication and upstream handoff do not.

Next authorized action: review this bounded increment, reconcile upstream task
intake with the active framework writer, and let H007/H009 owners resume the
existing dependency/acceptance sequence. Do not allocate a competing SSO item.

## R2 continuation — 2026-12-02, 13:46 Eastern

Same H011 branch/assignment; reviewed baseline
`7bde7a24515b9811f425212a8e591d1ae49f0498`. A separate read-only reviewer
found three actionable issues; focused reproductions failed before repair:

1. Core consumers were not scanned, so consistently renaming an optional
   fallback could pass. The gate now inspects the actual Core opener/renderer
   references against the optional inventory **without adding SSO to Core**.
2. Regex attribute extraction confused `data-src` with `src`, and missed a
   literal canvas with a fourth agent argument. Existing jsdom now parses actual
   script attributes without executing them; the correct canvas argument and
   literal Core script-loader references are checked. Both bypasses reject.
3. `python -I -B` still reads ignored bytecode. The adapter now creates a fresh
   external cache prefix, disables cache writes, and bounds the interpreter to
   60 seconds. A synthetic clean Git runtime with timestamp/size-valid substituted
   `.pyc` raised `UNREVIEWED_BYTECODE` before the repair and executes verified
   source afterwards. Actual upstream lesson retrieval also still passes.
   The lesson file digest moved into the existing revision lock; no pin changed.

Preflight now discovers all engineering test files, not only its original file.
CI explicitly selects Python 3.11 for the adapter regression alongside Node24.
Local results: **23 engineering + 44 Core/package + 70 SSO/product = 137 pass**,
plus lint, runtime/schema checks and unchanged package/source verification.
Hosted results and final immutable SHA are recorded in the PR checkpoint.

### Product execution without conflicting runtime writes

- H004/H007/H008: three real-source picker/opener tests protect Core operation
  when optional scripts cannot load, two-agent raw-HTML static selection with
  shared SSO removed, and the same selection when optional SSO schema is absent.
  No authentication client may be constructed on these static routes.
- H007/H009: [offline readback verifier](../scripts/engineering/resource-readback.mjs)
  compares a supplied export to the intended Core/enterprise source. It rejects
  the legacy alias in place of `sidebar_sso_canvas`, wrong environment, evidence
  older than one hour/future-dated, duplicate identities, wrong resource types,
  malformed base64 and stale resource bytes. Text uses the same canonical
  UTF-8/LF helper as bundle verification; binaries remain exact bytes.
- Readback output contains logical names/hashes, not resource content or
  environment identity. It explicitly reports caller-supplied **unverified
  provenance**, permissions/effective-layer/native acceptance **not run**.
  Do not equate this evidence check with current installed state.

```powershell
# Only consume an already-authorized export; this command never contacts a tenant.
node scripts/engineering/resource-readback.mjs `
  'C:\PrivateEvidence\resource-readback.json' enterprise `
  '<independently-verified-environment-guid>' '<expected-environment-name>'
```

Snapshot shape: `schemaVersion: 1`, `environment: { id, name }`,
`observedAt` (UTC ISO timestamp), and `resources` (array of exported Dataverse
`{ name, webresourcetype, content }` records, where `content` is base64).
`core` mode requires only the four committed Core resources; `enterprise`
requires those plus the six canonical optional resources. It does not execute
schema scripts, fetch an export, install anything, authorize deployment or
attest an export's provenance. Keep actual readbacks/private content out of Git.
No actual environment export was supplied or collected in R2; the CLI and
negative cases were executed only with synthetic local evidence.

### Latest upstream reconciliation and custody

At R2 review, Starter main remains
`f75f0d726103873e4d08839ce394492d96bf3728`; open Starter23 remains
`8b49579da4ecead9a874ca3e891553edc6e89669`. Automation main remains
`c677bfd9e5cbbb88baab582e4edd068b0b6979c7` (rc1); open rc2 PR31 remains
`a51c380cbac215282d30ee4df4e9e2fa71d9d6ce`. Mobile PR32 advanced to
`f865990ea20ef5e9d808b1d3f091fa43be691522`, still unmerged preview.
No published stable releases or new portable licensing were verified.

Actual rc2 changes concern verifier-root coverage and runtime-bookkeeping
fingerprints, not arbitrary task registration. `init` still creates zero
tasks; worker `--task-id` selects existing assessed IDs. Neither the worker nor
`tasks.reconcile` establishes a verified consumer task-registration contract.
No unsafe direct tasks.json writes, competing queue or automatic RC upgrade.
The existing upstream owners were asked for a supported interface in
[issue33](https://github.com/bradlaw76/Power-Platform-vs-code-starter-automation-pipeline/issues/33#issuecomment-7354931712).
The selected pinned framework therefore remains unchanged.

The existing H004/H007 directives and H112 shared-surface handoff were
acknowledged on PR31 before product tests. No shared opener/renderer, picker,
SSO validator/setup, solution, existing test helpers or owner branches were
edited. Existing redirect-extension mismatch and picker race/readability
findings remain with their current H004/H007 owners, not silently closed.
H112 local candidate remains `81939028e89cc8dcebf01367b1fc76aa7c3aa346`;
H010 PR30 remains `d9f675b02512ee9ee5102abee61e331017780bf1`. Neither was
cherry-picked, overwritten, merged or deployed.

Applied the same task-scoped shared lessons and selected test/diagnosis skills:
reproductions first, minimal fixes, real-source static behavior checks, explicit
offline-versus-native evidence and preserved ownership. Reusable cache-read and
dependency-edge findings are sent through existing upstream issue33 rather than
a second catalog. R2 baseline bundle is verified; SHA256
`F45086D3E0ECE6CA9E79ACDC09597E2FE6F2B169E09C4BA92316D743E3F5E02B`.
Full H011 remains incomplete at the upstream task-intake/native authorization
boundaries; independent repository implementation did not stop at that blocker.
