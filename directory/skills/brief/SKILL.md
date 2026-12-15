---
name: brief
disable-model-invocation: true
description: Get the OrgX operator chronicle for decisions, proof, goals, initiatives, gaps, and priorities.
---

Call `orgx_get_operator_brief` with `period: "30d"` after the user invokes this
command. Do not call other external tools unless the user separately asks.

Read the returned `chronicle` object and lead with
`chronicle.reportingNarrative.briefMarkdown`, then call out:

- decision chronology for yesterday, the past week, and the past 30 days
- artifact ledger
- PR velocity
- goals and initiatives
- data gaps
- the first recommended action

Use only the result returned by this command's current MCP call. Do not reuse an
earlier command result as current organizational authority. If the current call
reports expired, invalid, or missing authorization, stop and require native
OAuth reauthentication. Do not read, derive, transmit, or use a
working-directory or project-path alias as authority.

Be explicit when goals are provisional signals rather than accepted OrgX goals.
If the MCP call fails, report the exact connection or tool error and direct the
user to the native OrgX OAuth connection; do not fabricate a briefing.
