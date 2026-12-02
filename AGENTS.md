# Generic Sidebar engineering

Read [the allocation authority](https://github.com/bradlaw76/Generic.Sidebar/issues/21)
and [its non-allocating mirror](docs/work-items/H-REGISTRY.md) before writing.
Brad/ChatGPT allocates H-numbers; execution attempts do not allocate new numbers.
Keep existing worktree writers, resource fences, dirty files and approvals intact.
An expired lease is not a handoff. No tenant action, merge or release is implied.

Use the existing [.specify constitution](.specify/memory/constitution.md), not a
second constitution. Routine fixes need affected specs/tests reconciled, not a
complete planning rewrite.

Before implementation, retrieve applicable shared lessons with the pinned
[external adapter](scripts/engineering/framework.ps1) as described in
[H011 evidence](docs/H011-engineering-adoption.md). Do not execute an unreviewed
bootstrap, auto-update frameworks, or turn a local source check into native
Dynamics acceptance. Consult the selected `tdd` and `diagnosing-bugs` skills;
their Markdown-only scope does not authorize scripts, recursive dependencies,
new installations, or broader operations. The assignment's unattended mode
supplies routine testing decisions; consequential owner approvals still apply.

Run `node scripts/engineering/preflight.mjs check` for repository acceptance.
The `status` and `mobile-status` actions emit only local observations; neither
claims a live lease or enables mobile control. Publish generalized lessons to
the existing upstream Lessons Learned review, not a new local lessons database.
