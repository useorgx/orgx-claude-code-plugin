---
name: orgx-setup
description: Set up or repair the bundled OrgX MCP connection. Use only when the user asks to connect OrgX or when an OrgX MCP call reports an authentication error.
---

# Set up OrgX

Use only Claude Code's native OAuth connection flow:

1. For OrgX MCP tools, open `/mcp`, select `orgx`, and choose **Authenticate**.
   Claude Code completes the hosted server's native OAuth flow. Never ask the
   user to paste an access token into chat or into a checked-in file.
2. Verify the MCP server is connected in `/mcp`. A visible server entry alone
   is not proof of authentication; confirm the connected/authenticated state.
   This package requests `profile=claude-code`. Existing grants keep up to
   eight tools, including `orgx_update_work` for authorized updates.
   After the server update, fresh OAuth consent can enable up to 14 tools.
   Explain that the extra tools cover planning, decision capture, readiness,
   cost estimates and paid agent starts. The user's scopes limit discovery.
   Read access hides writes. A token refresh alone adds no tools.
3. If a tool is missing, check the current grant and server version. Offer
   reauthentication only if the user needs more access. Never switch to a
   broader profile or invent a tool alias to make the command work.
4. Retry only the OrgX action the user requested. Never start or retry paid
   agent work as part of setup.

The hosted profile excludes approval and completion authority.
Standard OrgX MCP usage may be recorded by the hosted service.
Opt-in cross-review uses Codex separately and sends no review data to OrgX.

If authentication fails, use only the `/mcp` state and its returned error for
troubleshooting. Do not inspect unrelated local or Claude data. Do not claim the
plugin is connected based only on installation.
