# OrgX for Claude Code

OrgX connects Claude Code to current work and reviewable outputs through Claude
Code's native OAuth flow. Status reads and explicit user-requested updates use
the authenticated account's grants.

The plugin surface is intentionally small:

- one remote HTTPS MCP connection
- four user-invoked commands:
  `/orgx-claude-code-plugin:orgx-login`,
  `/orgx-claude-code-plugin:orgx-status`,
  `/orgx-claude-code-plugin:orgx-operator-chronicle`, and
  `/orgx-claude-code-plugin:orgx-attach-output`
- one static setup skill for connection troubleshooting
- one `Stop` hook and a dependency-free attachment outbox helper
- cross-review, off until you turn it on: Codex reviews what Claude Code writes

Version 0.1.17 and later can retain an attachment request that the user explicitly queues.
At the end of a response, its `Stop` hook can ask the current Claude session to
retry that request through the existing OrgX MCP connection. The helper reads
only the hook's session identifier and loop flag; it does not read project files,
session text, or transcripts. Cross-review is separate and described below.
OrgX receives only the requested operation's
inputs, subject to the authenticated account's permissions. The hook makes no
HTTP requests and reads no OAuth credentials.

## Have Codex review what Claude Code writes

In Claude Code 2.1.337 or later:

```text
/plugin install useorgx/orgx-claude-code-plugin
```

Then say **"turn on cross-review with Astra"**, or leave the model out to use
Codex's default. It starts with your next message.

When Claude Code finishes a change, Codex reads your request and the change, and any
problem goes straight back to Claude Code to fix. It stops after 2 reviews for each
thing you ask. It needs both programs on the same computer, both signed in,
Node.js 18 or later, and macOS or Linux. It needs no OrgX account.

- It is off until you turn it on, one repository at a time.
- "NOT reviewed" means the review could not run, with the reason. It is never a
  pass, and that change is included in the next review.
- Each review uses your own Codex plan or key. Messages that change no files
  cost nothing.
- Your requests and the change go to Codex, with recognized secrets masked, and
  it can read the repository's files. Nothing from it is sent to OrgX. Its
  notes stay in `~/.orgx/cross-review`.
- It does not run in cloud sessions, on the web or on a phone.

## Install from the public marketplace

```bash
claude plugin marketplace add https://github.com/useorgx/orgx-claude-code-plugin.git --scope user
claude plugin install orgx-claude-code-plugin@orgx --scope user
```

Anthropic directory publication is a separate distribution state. Anthropic's
documentation describes both a general, community-driven plugin directory and
the `claude-plugins-official` Claude Code marketplace. Treat the provider
submission receipt and resulting catalog entry as authoritative for the actual
publication destination, then verify a fresh install from the marketplace named
there. Until Anthropic confirms publication, the HTTPS marketplace above is the
public self-serve installation path.

The OrgX wizard is another installation path and requires its own release
receipt. A compatible build must copy root `.mcp.json`, the hook configuration,
`scripts/attachment-outbox.mjs` and `scripts/cross-review/`, and remove older runtime
files. Verify those installed files and confirm that `/mcp` lists `orgx`;
an older wizard's successful exit does not establish compatibility.

## Connect OrgX

1. Open `/mcp` in Claude Code.
2. Select `orgx`.
3. Choose **Authenticate** and complete the OrgX consent flow in the browser.
4. Return to `/mcp` and confirm that `orgx` is connected.

No API key or bearer token belongs in the plugin manifest, chat, or a checked-in
file. Installation alone is not proof that OAuth succeeded.

The plugin connects to:

```text
https://mcp.useorgx.com/mcp?profile=claude-code
```

The planned `claude-code` profile supports up to 14 tools. Your OAuth
permissions determine which tools you see. The four commands in this
Claude Code package and its hooks keep their current permissions.
The [Orgx Work Brief directory plugin](https://github.com/useorgx/orgx-claude-code-plugin/blob/codex/directory-bundle-dec15/directory/README.md) uses the same
server with a different set of skills.

**Existing grants** keep up to eight tools, even after a token refresh.

- `orgx_search`
- `orgx_inspect`
- `orgx_get_next_actions`
- `orgx_get_agent_status`
- `orgx_get_initiative_progress`
- `orgx_get_operation_status`
- `orgx_get_operator_brief`
- `orgx_update_work`

**Fresh OAuth consent** after the server update can enable six more tools
under the existing scopes. These let Claude validate and save plans, record
decisions, check readiness, estimate costs and start paid agent tasks.

- `orgx_validate_initiative_plan`
- `orgx_create_initiative_hierarchy`
- `orgx_capture_decision`
- `orgx_check_execution_readiness`
- `orgx_estimate_agent_task`
- `orgx_start_agent_task`

Read access hides writes. Saving changes and starting paid work require
the corresponding write permissions. Confirm the task, cost estimate,
spending limit and any outside actions before starting an agent. This
package's commands and hooks never start OrgX agents. Opt-in cross-review
uses your own Codex installation independently of OrgX.

The update operation accepts a bounded content patch or one output
attachment and requires a stable retry key. An attachment goes to review.
The profile has no tools for deleting work, approving it or marking it complete.
Standard OrgX MCP usage may be recorded by the hosted service for operation
and metering. The installed plugin adds no local telemetry or background
reporting to OrgX.

The release manifest fingerprint binds the profile and its full tool list.
The separate `read-only` profile keeps its seven informational operations.
If a requested tool is missing, check the current grant and deployed profile
before reconnecting. Do not switch to a broader profile or guess a tool name.

## User-invoked workflows

- `/orgx-claude-code-plugin:orgx-login` explains the native OAuth connection
  flow.
- `/orgx-claude-code-plugin:orgx-status` calls `orgx_get_initiative_progress` for a
  requested initiative.
- `/orgx-claude-code-plugin:orgx-operator-chronicle` calls
  `orgx_get_operator_brief` for the last 30 days.
- `/orgx-claude-code-plugin:orgx-attach-output` inspects the requested target,
  attaches one durable output through `orgx_update_work`, then inspects the
  stored artifact. It presents the canonical answer, linked decisions, source
  notes, context, files and receipt when OrgX has recorded them. The user can
  explicitly queue an attachment with its selected HTTPS output URL, list queued
  requests, retry a selected request, clear a local request, or run `recover`
  after an interrupted local queue write.

The source files keep their short names under `commands/`; Claude Code adds the
plugin namespace to installed slash-command invocations.

The commands are user-invoked. The attachment `Stop` hook handles only
explicitly queued attachment requests from its own session.

## Session security boundary

Every attachment attempt uses current `orgx_inspect` results to check the target
and workspace, then calls the existing `orgx_update_work` through Claude Code's
native OAuth connection. Stored request data and an earlier MCP response grant
no continuing authority. Expired or missing authorization requires native OAuth
reauthentication; a denied or invalid request stays paused.

Apart from cross-review where you turned it on, the plugin does not read or
transmit the current working directory, repository path, or path aliases. Queued requests live in the user's home directory at
`~/.config/useorgx/claude-code/attachment-outbox`, with directory mode `0700` and
file mode `0600`. It retains only the selected attachment request and its retry
state, with at most 20 entries of 64 KiB each. It does not discover files, upload
local paths, or retain tokens, session text or transcripts. Native OAuth and the
hosted MCP service own authorization expiry.

An ambiguous attempt retains its exact payload and stable retry key. The hook
emits bounded instructions for the current Claude session; it cannot attach an
output itself or publish a newly discovered output. Automatic retries stop after
three attempts, and requests older than seven days pause. Authentication,
permission and validation failures also pause. Only an explicit retry command
resumes a paused request. Another session cannot automatically retry it. Clear
removes the local request only; it does not delete an OrgX artifact.

Use the attachment command's explicit `recover` action if a crash interrupted a
local queue write. It refuses recovery while the recorded owner process is
alive. For a dead owner, it can release the stale lock and restore a valid
uncommitted request as paused with reason `recovered`, preserving its exact
payload and retry key. An explicit retry is still required. Recovery discards
incomplete staging data and rejects unknown files; it makes no MCP call. Do not
force a live lock or delete unrelated files.

Claude Code does not run `Stop` when the user interrupts a response or when an
API error ends the turn. Those paths leave an attachment pending; the hook does
not establish delivery.

Attachment succeeds only when the current MCP response identifies the stored
artifact. Review, client acceptance and work completion remain separate. The
outbox does not replace Wizard's runtime capture.

`plugin.manifest.json` records this boundary as a machine-checked contract.
Version 0.1.18 requires a new directory review. Local protocol tests establish
the hook and queue behavior; they do not prove native OAuth, a live attachment,
directory publication or a signed package. Deploy the matching app attachment
route and MCP `claude-code` profile before distributing this version.

## Data and support

- Privacy: https://useorgx.com/privacy
- Terms: https://useorgx.com/terms
- Support: https://useorgx.com/support
- Security contact: reviewers@useorgx.com
- License: MIT

## Development and validation

Requirements: Node.js 18+ and a current Claude Code CLI supporting exec-form
command hooks. Plugin validation was exercised with Claude Code 2.1.309.

```bash
npm ci
npm run check
claude plugin validate . --strict
npm pack --dry-run --json
```

Record the actual CLI validation result for the release. Claude Code 2.1.309's
strict validator currently reports pre-existing plugin-name and missing-icon
warnings for this package; strict validation has not passed. Normal validation
and a live OAuth attachment need their own recorded results.

Run the local plugin in an isolated Claude session:

```bash
claude --plugin-dir . -p "Reply with exactly: plugin-smoke-ok"
```

Release and directory-review evidence is tracked in:

- `docs/release-checklist.md`
- `docs/anthropic-plugin-directory-submission.md`

Source readiness, submission, review, approval, directory publication, and an
Anthropic Verified badge are distinct states.

## About OrgX

[OrgX](https://useorgx.com) is proof for AI-delivered work — the operating record your agents and tools share. Agents in ChatGPT, Claude, Cursor, and Codex work from one record of decisions, approvals, and work receipts.

- [OrgX FAQ](https://useorgx.com/faq): what it is, who it's for, and what it costs
- [Agent work receipts](https://useorgx.com/agent-work-receipts): how finished agent work is checked and signed off
- [Pricing](https://useorgx.com/pricing)
- Hosted MCP server: [useorgx/orgx-mcp](https://github.com/useorgx/orgx-mcp)
