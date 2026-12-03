# Copilot Instructions

## SpeckKit Integration

This project is governed by the SpeckKit registry.

**Registry:** https://github.com/bradlaw76/SpeckKit-Project-Development
**Agent Defaults:** https://raw.githubusercontent.com/bradlaw76/SpeckKit-Project-Development/main/AGENT_BEHAVIOR_DEFAULTS.jsonc

---

## Code Standards (Auto-Apply — DEFAULT YES)

When creating or modifying component files, ALWAYS apply the component header
comment block. Do NOT skip unless the user explicitly says to omit comments.

### Standards

| Standard | Default | Source |
|----------|---------|--------|
| Component Header Block | Auto-apply | [Template](https://raw.githubusercontent.com/bradlaw76/SpeckKit-Project-Development/main/code-standards/comments/component-header-block.md) |

**Template:** https://raw.githubusercontent.com/bradlaw76/SpeckKit-Project-Development/main/code-standards/comments/component-header-block.md
**Catalog:** https://raw.githubusercontent.com/bradlaw76/SpeckKit-Project-Development/main/code-standards/CODE_STANDARDS_CATALOG.json.md

### Rules
1. Apply the component header comment block to every new component file.
2. Update CHANGELOG, LAST UPDATED, and VERSION when modifying existing components.
3. Fill in all bracketed values based on project context.
4. Only skip if user explicitly says "no comments" or "skip header."

---

## UI References (Ask First — DEFAULT ASK)

UI references are available for platform-specific context. Confirm with the
user before loading.

**Catalog:** https://raw.githubusercontent.com/bradlaw76/SpeckKit-Project-Development/main/ui-references/UI_REFERENCE_CATALOG.json.md

### Available References

| ID | Platform | Path |
|----|----------|------|
| dynamics365-contact-center-cases-grid | Dynamics 365 | ui-references/dynamics365/ui/contact-center-cases-grid.jsonc |

### Rules
1. Ask: "Should I load UI reference context for [platform]?"
2. Only load if user confirms or the task clearly involves that platform's UI.
3. Use `reusablePatterns` for component conventions.
4. Use `visualIndicators` for color/badge mappings.

---

## Agent Behavior Summary

| Resource | Default | Action |
|----------|---------|--------|
| Code Standards (comment headers) | **YES** | Apply automatically |
| UI References (platform layouts) | **ASK** | Confirm with user |

## Learnings

- Deployment scripts may read a `candidate/` subfolder rather than adjacent
  handoff files: resolve the exact input path before declaring source lost.
  A public patch plus private saved base can close local provenance without
  proving public-only reproducibility. Source custody preserves original
  observation time; later archive verification must not become fresh readback.
- Microsoft's backup support excludes subscription-based trials from both
  system and manual backups. An empty listing or Dataverse publish privilege
  is not recovery permission. Never convert an environment or attempt a
  backup/export/restore as a silent substitute under a demo freeze.
- Package parity and Core-only composition are separate gates. Use existing
  `verify-core-package.ps1 -RequireCoreOnly` for explicit strict composition;
  passing either mode never certifies C06 browser isolation or grants deployment.

- Resolve operational development, standalone acceptance and downstream
  consumer roles separately from verified environment ID/URL/org and deployment
  receipts; a previously authorized target is not automatically authoritative.
  Contact Center `3516f962-1f69-e81b-8df1-5b52add15d0d`
  (`https://healthconnectcenter.crm.dynamics.com/`) is the protected Sidebar
  operational baseline; CRM9 `be1878e4-0b53-e7ab-89df-87688979ac97` is older
  standalone acceptance. See `docs/H009_OPERATIONAL_BASELINE.md` before action.
  The scoped owner demo freeze through Dec11 inclusive prohibits affecting
  Sidebar/dependencies/presenters, not unrelated development; expiration is
  not deployment permission. No CRM9 preparation/new backups under this freeze.
- Compare exact decoded bytes to raw deployment hashes and H011-normalized
  text to normalized source hashes. A newline-only difference is not drift;
  an installed suffix alias is not canonical identity, a matching receipt is
  not complete source provenance, and local orphan Git commits are not proof
  that all installed improvements are published.

- Shared side panes must use supported `alwaysRender`, `hidden` and `select()`
  APIs, not `bringToFront()`/`setVisible()` shims. Same-config tracking cannot
  recover an already-unmounted resource: invalidate tracking once when upgrading
  a pre-retention pane, then preserve its frames on repeated opens.
- Test async navigation at the completion boundary as well as initiation:
  superseded reads/auth must not navigate, replace newer frames or display
  stale errors. Keep recovery UI inside the panel content so it cannot cover
  tab selection, and retain the shell for a visible no-refresh Retry.
- A registry E404 establishes distribution unavailability, not global absence.
  Check authoritative upstream releases and the parent's supported semver range
  before escalating; never replace the approved registry or force another major
  merely to remove an advisory match.
- Authenticated inventory must bind every read to the verified environment ID;
  PAC can exit zero while printing `Error:`, and an empty layer query is not
  layer acceptance. Compare actual content, resource identities and required
  columns before recommending a resource-only update; whole solution packages
  can also carry form/app changes and activated data-writing automation.
