# OrgX

Use your OrgX account to check team priorities and link evidence to existing work. Connect the bundled OrgX server through native OAuth. Choose Read for reports. Attaching an output requires workspace write access.

- `/orgx-work-brief:brief` shows what needs you, what finished and what is stuck.
- `/orgx-work-brief:status` shows progress, blockers and pending decisions for one project, by name or link.
- `/orgx-work-brief:pick-up` shows where another agent or person left off, and the next step.
- `/orgx-work-brief:plan-goal` turns a goal into a plan and saves it after you confirm.
- `/orgx-work-brief:define-done` agrees what finished work must show, before the work starts.
- `/orgx-work-brief:save-decision` saves a decision from this chat for the next agent.
- `/orgx-work-brief:save-rule` saves a correction as a rule that later work is checked against. Only the workspace owner can save rules.
- `/orgx-work-brief:attach-output` links a finished file or page to its task after you confirm.

You can also just ask, except for attaching an output, which runs only when you type it. Saving plans, decisions, rules and finish lines requires Operate access. If you connected before these were added, authorize OrgX again and review the permissions.

## Data handling

Claude sends tool arguments to https://mcp.useorgx.com using the claude-code profile. These can include workspace and record IDs, reporting periods, and the title and URL you choose to share. OrgX returns authorized workspace records to Claude, stores attached links on the target record and may record usage. Share only links intended for the workspace. The bundle contains no local scripts, hooks, file upload or automatic retry.

When you search or save, Claude also sends the search words, decisions, plans, criteria and rules you confirm, and OrgX stores what you save.

When you attach proof, Claude explains the possible cost and asks you to confirm. After saving the link, OrgX may send the output's name, type, URL and linked work ID to a model provider for an automatic check. This check may incur costs.

[Privacy](https://useorgx.com/privacy) · [Support](https://useorgx.com/support)
