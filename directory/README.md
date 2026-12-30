# OrgX

Use your OrgX account to check team priorities and link evidence to existing work. Connect the bundled OrgX server through native OAuth. Choose Read for reports. Attaching an output requires workspace write access.

- `/orgx-work-brief:status` with an initiative UUID shows progress, blockers and pending decisions.
- `/orgx-work-brief:brief` summarizes the last 30 days of decisions and evidence.
- `/orgx-work-brief:attach-output` with an existing work record and a durable HTTPS URL links that output for review after confirmation.

## Data handling

Claude sends tool arguments to https://mcp.useorgx.com using the claude-code profile. These can include workspace and record IDs, reporting periods, and the title and URL you choose to share. OrgX returns authorized workspace records to Claude, stores attached links on the target record and may record usage. Share only links intended for the workspace. The bundle contains no local scripts, hooks, file upload or automatic retry.

[Privacy](https://useorgx.com/privacy) · [Support](https://useorgx.com/support)
