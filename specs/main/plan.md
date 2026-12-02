# Implementation Plan: Generic.Sidebar — Sidebar UX Demo

**Branch**: `main` | **Date**: 2026-02-17 | **Spec**: /specs/main/spec.md (to be created)
**Input**: UX demo requirements for Dynamics 365 sidebar kit; configuration-driven behavior via Dataverse

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

### Consolidated integration execution - 2026-12-02

Continue the same PR #33 from verified `66b7fbc`, not a new H-number or product
branch. Selectively integrate H112 `8193902` supported retention/selection and
tab/action separation, then reproduce and repair combined record-open/read/
iframe lifecycle races through existing public seams (FR-043 through FR-045).
Retain all 182 cases and add 14 behavioral cases. Rebuild the unreleased Core
v12 ZIP with existing PAC tooling and verify all four mappings; retain the exact
optional delivery archive. Repeat all 251 lock-version public advisory queries.
Prepare the consolidated read-only request for Brad - Generic Sidebar Sandbox
(`be1878e4-0b53-e7ab-89df-87688979ac97`), but execute no native operation.
Publish source/hosted evidence and proposed PR dispositions in the same draft.
H112 acknowledgement/adoption and registry patch distribution are explicit
owner-dependent gates, not reasons to replace their executor or weaken controls.

### H004/H007/H008/H009 recovery execution - 2026-12-02

Historical optional-runtime phase, superseded by the integration phase above:

Consume H011 R2 `5fd174f05e536953a5503ad53441a081c170b092` without another
H-number or framework. Reuse its pinned TDD/diagnosis guidance, bounded preflight,
enterprise contract and resource-readback CLI. Work only in the isolated
`fix/h004-h007-runtime-recovery` continuation; existing owner branches and
original dirty work stay untouched.

1. Reproduce each independent optional-runtime defect through existing public
   interfaces before repairing it (FR-035 through FR-042).
2. Verify actual redirect/identity/readiness boundaries, static/no-auth behavior
   and bounded late-completion rejection; keep Core opener/renderer serialized
   with the existing H112 owner, not copied from that candidate.
3. Rebuild only the optional delivery bundle; verify its source entry hashes and
   the unchanged four-resource Core solution. Run the existing preflight.
4. Prepare synthetic-only H009 readback evidence until an authorized real
   export exists; publish a stacked PR and owner receipts, without merges,
   native access, tenant writes or deployment.

Constitution check: configuration-driven behavior and Core packaging preserved;
optional SSO dependencies remain outside Core. Safe embedding is not blanket
certified: existing administrator raw HTML trust and shared native lifecycle
findings remain explicit release gates. No new scheduler, service, mandatory
runtime framework or dependency is introduced.

Implement a configuration-driven Dynamics 365 sidebar that renders up to four panels (title, instructions band, embed content) inside a model-driven app side pane. Panels read from Dataverse (`sidebar_genericsidebar`) and support Copilot, Canvas App, URL, and raw HTML embeds. GitHub Pages provide public documentation, release statistics, and agent guidance.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: HTML5, CSS3, JavaScript (ES6+); PowerShell scripts for agent context  
**Primary Dependencies**: Dynamics 365 `Xrm.WebApi`, `Xrm.App.sidePanes`; Chart.js (GitHub Pages); Tailwind CDN (GitHub Pages only)  
**Storage**: Dataverse (table: `sidebar_genericsidebar`)  
**Testing**: Manual acceptance using `TEST_ACCEPTANCE.md`; automated tests NEEDS CLARIFICATION  
**Target Platform**: Dynamics 365 model-driven apps (side pane), GitHub Pages  
**Project Type**: web (Dynamics 365 web resources + static website)  
**Performance Goals**: NEEDS CLARIFICATION  
**Constraints**: Zero redeployment for config changes; Safe embedding (`referrerPolicy`, explicit `allow`); WCAG 2.1 AA; graceful degradation on API failures  
**Scale/Scope**: NEEDS CLARIFICATION

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Configuration-Driven: All behavior sourced from Dataverse record fields (pass/fail)
- Zero-Redeployment: Config changes require no web resource redeploy (pass/fail)
- Safe Embedding: Iframes use strict referrer policy, explicit `allow`; no raw `innerHTML` from external APIs (pass/fail)
- Graceful Degradation: Placeholders and error messages render on missing config or API failures (pass/fail)
- Accessibility: WCAG 2.1 AA; `aria-label` on charts, `scope="col"` on table headers; skip-to-content links; consistent navigation (pass/fail)

## Project Structure

### Documentation (this feature)

```text
specs/[###-feature]/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
web resources/
├── sidebar_sidebar.html
├── sidebar_sidebar.js
├── sidebar_welcome.html
├── sidebar_GenericSidebarAgent.html
├── sidebar_GenericSidebar_AdminSurvey.html
└── generic.sidebar.logo.png

pages/
├── agent/index.html
├── copilot/index.html
└── (site pages and downloads)

specs/main/
├── plan.md
├── spec.md
├── dataverse-schema.md
├── scripts/
│   └── create-dataverse-schema.ps1
└── checklists/
    └── requirements.md

Generic.AndroidCellPhone/
├── AndroidCellPhone.html          # Samsung S25 Ultra phone simulator (v2.5.0)
├── AndroidCellPhone_v2.4.0.html   # Archived v2.4.0 (lock screen, camera, Demo Panel)
├── DOCUMENTATION.md               # Comprehensive technical documentation
├── plans/
│   ├── 2026-03-05-android-phone-simulator.md
│   └── 2026-03-05-android-phone-simulator-design.md
└── Requirmeents.md/               # (sic — legacy folder name)
    ├── s25-ultra-phone-simulator-spec.md
    ├── s25-ultra-phone-simulator-build.md
    └── android_phone_simulator_demo_profiles.md

SidecarItems/
├── Copilot.html
├── Veteran Journey.html
└── Genesys Softphone/
    ├── Genesys Softphone.html      # DO NOT MODIFY
    ├── android_phone_simulator.html
    └── sidebar_generic_call_simulator.html

.specify/
├── memory/constitution.md
└── scripts/powershell/*
```

**Structure Decision**: Use Dynamics 365 web resources for runtime (under `web resources/`) and GitHub Pages for public site (`pages/`, `downloads/`). Feature documentation lives under `specs/main/`.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| [e.g., 4th project] | [current need] | [why 3 projects insufficient] |
| [e.g., Repository pattern] | [specific problem] | [why direct DB access insufficient] |
