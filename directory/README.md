# OrgX Work Brief

Your AI agents say the work is done. You still have to find it, check it and work out what is waiting on you.

OrgX keeps one record of that work, whichever AI tool did it. This plugin brings the record into Claude: what finished, the proof attached to it, what is stuck and which decisions need your answer.

## Ask Claude

- "What needs me in OrgX right now?"
- "What did my agents finish this week, and where is the proof?"
- "How is the website launch going in OrgX, and what is blocking it?"

Claude can read your brief and check progress when you ask. You can also type a command:

- `/orgx-work-brief:brief` shows what needs your answer and what finished recently. Ask for a day, a week or 30 days.
- `/orgx-work-brief:status` shows progress, blockers and open decisions for one piece of work. Give its name or a link.
- `/orgx-work-brief:attach-output` links a finished file or page to existing OrgX work for review. It runs only when you type it, and Claude asks you to confirm before it saves anything.

## What to expect

- It shows work recorded in OrgX. Work your agents did elsewhere appears only if it was recorded there.
- Attached proof is there for you to check. A link by itself does not mean the work is correct.
- Claude does not approve or reject anything for you. You make those calls in OrgX.

## Get started

1. Add the plugin and connect the bundled OrgX connector.
2. Sign in, or create an account at [useorgx.com](https://useorgx.com). There is a free plan.
3. Choose Read to see briefs and progress. Attaching work also needs write access to the workspace.

## Data handling

Claude sends tool arguments to https://mcp.useorgx.com using the claude-code profile. These can include search words, workspace and record IDs, reporting periods, and the title and URL you choose to share. OrgX returns authorized workspace records to Claude, stores attached links on the target record and may record usage. Share only links intended for the workspace. The bundle contains no local scripts, hooks, file upload or automatic retry.

[Documentation](https://docs.useorgx.com/docs/api/mcp-protocol) · [Privacy](https://useorgx.com/privacy) · [Terms](https://useorgx.com/terms) · [Support](https://useorgx.com/support)
