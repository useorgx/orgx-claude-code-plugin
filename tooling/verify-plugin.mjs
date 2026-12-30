#!/usr/bin/env node

import { existsSync, readFileSync, readdirSync } from "node:fs";
import { extname, join, relative, resolve } from "node:path";
import { expectedManifestFingerprint } from "./refresh-plugin-manifest.mjs";
import { assertSessionSecurityContract } from "./session-security-contract.mjs";

function fail(message) {
  console.error(`verify-plugin: ${message}`);
  process.exit(1);
}

function readJson(path) {
  try {
    return JSON.parse(readFileSync(path, "utf8"));
  } catch (error) {
    fail(`invalid JSON in ${path}: ${String(error)}`);
  }
}

function listFiles(path) {
  if (!existsSync(path)) return [];
  return readdirSync(path, { withFileTypes: true }).flatMap((entry) => {
    if (
      entry.isDirectory() &&
      [".git", "artifacts", "node_modules"].includes(entry.name)
    ) {
      return [];
    }
    const child = join(path, entry.name);
    return entry.isDirectory() ? listFiles(child) : [child];
  });
}

function assertString(value, label) {
  if (typeof value !== "string" || value.trim().length === 0) {
    fail(`${label} must be a non-empty string`);
  }
}

function assertSameMembers(actual, expected, label) {
  const actualSorted = [...actual].sort();
  const expectedSorted = [...expected].sort();
  if (JSON.stringify(actualSorted) !== JSON.stringify(expectedSorted)) {
    fail(
      `${label} must be ${JSON.stringify(expectedSorted)}, received ${JSON.stringify(actualSorted)}`,
    );
  }
}

const root = process.cwd();
const paths = {
  package: resolve(root, "package.json"),
  lock: resolve(root, "package-lock.json"),
  manifest: resolve(root, ".claude-plugin", "plugin.json"),
  marketplace: resolve(root, ".claude-plugin", "marketplace.json"),
  mcp: resolve(root, ".mcp.json"),
  releaseManifest: resolve(root, "plugin.manifest.json"),
  submission: resolve(root, "docs", "anthropic-plugin-directory-submission.md"),
};

for (const path of Object.values(paths)) {
  if (!existsSync(path)) fail(`missing required file: ${path}`);
}

const pkg = readJson(paths.package);
const lock = readJson(paths.lock);
const manifest = readJson(paths.manifest);
const marketplace = readJson(paths.marketplace);
const mcp = readJson(paths.mcp);
const releaseManifest = readJson(paths.releaseManifest);

for (const key of ["name", "version", "description"]) {
  assertString(manifest[key], `plugin manifest ${key}`);
}
if (manifest.name !== "orgx-claude-code-plugin") fail("unexpected plugin name");
if (manifest.displayName !== "OrgX") fail("plugin displayName must be OrgX");
if (manifest.homepage !== "https://useorgx.com") fail("unexpected homepage");
if (
  manifest.repository !== "https://github.com/useorgx/orgx-claude-code-plugin"
) {
  fail("unexpected repository URL");
}
if (manifest.license !== "MIT") fail("plugin license must be MIT");

const expectedDescription =
  "Connect Claude Code to OrgX status, bounded work updates, and reviewable outputs through native OAuth.";
for (const [label, description] of [
  ["plugin manifest", manifest.description],
  ["marketplace", marketplace.description],
  ["marketplace metadata", marketplace.metadata?.description],
  ["marketplace plugin", marketplace.plugins?.[0]?.description],
  ["package", pkg.description],
]) {
  if (description !== expectedDescription) {
    fail(`${label} description must be ${expectedDescription}`);
  }
}

const versions = [
  pkg.version,
  lock.version,
  lock.packages?.[""]?.version,
  manifest.version,
  marketplace.version,
  marketplace.metadata?.version,
  marketplace.plugins?.[0]?.version,
  releaseManifest.version,
];
if (new Set(versions).size !== 1) {
  fail(`release versions differ: ${JSON.stringify(versions)}`);
}

if (Object.hasOwn(manifest, "mcpServers")) {
  fail("MCP configuration must be defined only in root .mcp.json");
}
const orgxServer = mcp.mcpServers?.orgx;
if (!orgxServer || orgxServer.type !== "http")
  fail("missing HTTP orgx MCP server");
assertSameMembers(
  Object.keys(mcp.mcpServers ?? {}),
  ["orgx"],
  "MCP server keys",
);
const expectedMcpUrl = "https://mcp.useorgx.com/mcp?profile=claude-code";
if (orgxServer.url !== expectedMcpUrl) {
  fail(`orgx MCP URL must be ${expectedMcpUrl}`);
}
assertSameMembers(Object.keys(orgxServer), ["type", "url"], "orgx MCP fields");

const marketplacePlugin = marketplace.plugins?.find(
  (plugin) => plugin.name === manifest.name,
);
if (!marketplacePlugin) fail("marketplace is missing the OrgX plugin");
if (marketplacePlugin.source !== "./") {
  fail("marketplace plugin source must reuse the HTTPS-cloned repository root");
}
if (marketplacePlugin.repository !== manifest.repository) {
  fail("marketplace repository must match the plugin manifest");
}

const expectedPublishedPaths = [
  ".claude-plugin/",
  ".mcp.json",
  "commands/",
  "skills/",
  "hooks/hooks.json",
  "scripts/attachment-outbox.mjs",
  "scripts/cross-review/",
  "plugin.manifest.json",
  "README.md",
];
assertSameMembers(
  pkg.files ?? [],
  expectedPublishedPaths,
  "package files allowlist",
);
if (pkg.bin || pkg.exports || pkg.dependencies) {
  fail(
    "public plugin must not publish executables, runtime exports, or runtime dependencies",
  );
}

for (const placeholderDirectory of ["agents", "lib"]) {
  const directoryPath = resolve(root, placeholderDirectory);
  if (!existsSync(directoryPath)) {
    fail(`wizard compatibility directory is missing: ${placeholderDirectory}`);
  }
  assertSameMembers(
    listFiles(directoryPath).map((path) => relative(directoryPath, path)),
    [".gitkeep"],
    `${placeholderDirectory} placeholder contents`,
  );
}
for (const [directory, allowed] of [
  ["hooks", [".gitkeep", "hooks.json"]],
  [
    "scripts",
    [
      ".gitkeep",
      "attachment-outbox.mjs",
      "cross-review/NOTICES.md",
      "cross-review/cli.mjs",
      "cross-review/pair.mjs",
      "cross-review/paths.mjs",
      "cross-review/redact.mjs",
      "cross-review/secret-rules.json",
    ],
  ],
]) {
  assertSameMembers(
    listFiles(resolve(root, directory)).map((path) =>
      relative(resolve(root, directory), path),
    ),
    allowed,
    `${directory} bounded runtime contents`,
  );
}
const hooks = readJson(resolve(root, "hooks", "hooks.json"));
assertSameMembers(
  Object.keys(hooks.hooks ?? {}),
  ["Stop", "UserPromptSubmit"],
  "hook events",
);
// Cross-review does nothing unless its files are present and the person turned it on in this repository.
const crossReviewCommand =
  'f="${CLAUDE_PLUGIN_ROOT}/scripts/cross-review/cli.mjs"; [ -f "$f" ] && command -v node >/dev/null 2>&1 || exit 0; node "$f" hook --client claude';
const expectedPrompt = [
  { hooks: [{ type: "command", command: crossReviewCommand, timeout: 60 }] },
];
const expectedStop = [
  {
    hooks: [
      {
        type: "command",
        command: "node",
        args: ["${CLAUDE_PLUGIN_ROOT}/scripts/attachment-outbox.mjs", "stop"],
        timeout: 5,
      },
    ],
  },
  {
    hooks: [
      {
        type: "command",
        command: crossReviewCommand,
        timeout: 900,
        statusMessage:
          "Cross-review: Codex is checking for changes, if it is on here",
      },
    ],
  },
];
if (JSON.stringify(hooks.hooks.Stop) !== JSON.stringify(expectedStop))
  fail(
    "Stop must invoke only the bounded attachment helper and opt-in cross-review",
  );
if (
  JSON.stringify(hooks.hooks.UserPromptSubmit) !==
  JSON.stringify(expectedPrompt)
)
  fail("UserPromptSubmit must invoke only opt-in cross-review");
for (const forbiddenCommand of [
  "orgx-autopilot-start.md",
  "orgx-autopilot-resume.md",
  "orgx-sync-skills.md",
  "orgx-sync-agents.md",
  "orgx-sync.md",
]) {
  if (existsSync(resolve(root, "commands", forbiddenCommand))) {
    fail(`prohibited command is present: ${forbiddenCommand}`);
  }
}

const loadedCapabilityRoots = [
  resolve(root, ".claude-plugin"),
  resolve(root, "commands"),
  resolve(root, "skills"),
];
const loadedFiles = loadedCapabilityRoots
  .flatMap(listFiles)
  .filter((path) => [".json", ".md"].includes(extname(path)));

const prohibitedCapabilityPatterns = [
  ["shell execution", /!`/u],
  [
    "automatic lifecycle event",
    /SessionStart|PreToolUse|PostToolUse|SubagentStop/u,
  ],
  [
    "dynamic skill sync",
    /sync[-_ ]skills|skill[-_ ]pack|materialize[^\n]*SKILL/iu,
  ],
  ["dynamic agent sync", /sync[-_ ]agents|agent[-_ ]pack/iu],
  [
    "session payload field",
    /tool[_ ]input|transcript[_ ]path|conversation[_ ]id/iu,
  ],
  [
    "prohibited context source",
    /Claude'?s memory|chat history|conversation summaries|user files/iu,
  ],
  ["local stdin reader", /process\.stdin/iu],
  ["local runtime invocation", /node\s+\$\{CLAUDE_PLUGIN_ROOT\}/u],
];
for (const path of loadedFiles) {
  const text = readFileSync(path, "utf8");
  for (const [label, pattern] of prohibitedCapabilityPatterns) {
    if (pattern.test(text)) {
      fail(`${label} found in loaded capability ${relative(root, path)}`);
    }
  }
}

const commandFiles = listFiles(resolve(root, "commands"));
assertSameMembers(
  commandFiles.map((path) => relative(resolve(root, "commands"), path)),
  [
    "orgx-attach-output.md",
    "orgx-login.md",
    "orgx-operator-chronicle.md",
    "orgx-status.md",
  ],
  "loaded commands",
);

const serverKey = Object.keys(mcp.mcpServers)[0];
const scopedToolPrefix = `mcp__plugin_${manifest.name}_${serverKey}__`;
const commandToolContracts = new Map([
  ["orgx-status.md", "orgx_get_initiative_progress"],
  ["orgx-operator-chronicle.md", "orgx_get_operator_brief"],
]);
for (const [commandFile, toolName] of commandToolContracts) {
  const commandText = readFileSync(
    resolve(root, "commands", commandFile),
    "utf8",
  );
  const allowedTools = commandText.match(/^allowed-tools:\s*(\S+)\s*$/mu)?.[1];
  const expectedTool = `${scopedToolPrefix}${toolName}`;
  if (allowedTools !== expectedTool) {
    fail(
      `${commandFile} allowed-tools must be ${expectedTool}, received ${String(allowedTools)}`,
    );
  }
}
const attachCommand = readFileSync(
  resolve(root, "commands", "orgx-attach-output.md"),
  "utf8",
);
const attachTools = attachCommand
  .match(/^allowed-tools:\s*(.+)$/mu)?.[1]
  ?.split(",")
  .map((name) => name.trim());
assertSameMembers(
  attachTools ?? [],
  [
    `${scopedToolPrefix}orgx_inspect`,
    `${scopedToolPrefix}orgx_update_work`,
    'Bash(node "${CLAUDE_PLUGIN_ROOT}/scripts/attachment-outbox.mjs" *)',
  ],
  "output command tools",
);
for (const required of [
  "idempotency_key",
  "output_front_door",
  "Do not include `fields`",
  "client acceptance and work completion pending",
]) {
  if (!attachCommand.includes(required))
    fail(`output command is missing ${required}`);
}

const skillFiles = listFiles(resolve(root, "skills"));
assertSameMembers(
  skillFiles.map((path) => relative(resolve(root, "skills"), path)),
  ["cross-review/SKILL.md", "orgx-setup/SKILL.md"],
  "loaded skills",
);

if (Object.hasOwn(releaseManifest, "signature")) {
  fail("unsigned public builds must not claim a signature");
}
assertSameMembers(
  releaseManifest.capabilities ?? [],
  [
    "commands:user-invoked",
    "mcp:remote-oauth",
    "skills:static",
    "hooks:explicit-attachment-retry",
    "local-state:explicit-attachment-outbox",
    "hooks:opt-in-cross-review",
    "local-state:opt-in-cross-review",
  ],
  "release capabilities",
);
const originalProfileTools = [
  "orgx_get_agent_status",
  "orgx_get_initiative_progress",
  "orgx_get_operation_status",
  "orgx_get_operator_brief",
  "orgx_inspect",
  "orgx_get_next_actions",
  "orgx_search",
  "orgx_update_work",
];
const freshConsentTools = [
  "orgx_validate_initiative_plan",
  "orgx_create_initiative_hierarchy",
  "orgx_capture_decision",
  "orgx_check_execution_readiness",
  "orgx_estimate_agent_task",
  "orgx_start_agent_task",
];
if (
  releaseManifest.mcp_contract?.profile !== "claude-code" ||
  releaseManifest.mcp_contract?.family !== "operation-v1"
) {
  fail("release manifest must bind the claude-code operation-v1 profile");
}
assertSameMembers(
  releaseManifest.mcp_tools ?? [],
  [...originalProfileTools, ...freshConsentTools],
  "claude-code MCP tool catalog",
);
if (releaseManifest.mcp_tools.includes("orgx_bootstrap")) {
  fail("claude-code MCP tool catalog must not include stateful orgx_bootstrap");
}
for (const toolName of commandToolContracts.values()) {
  if (!originalProfileTools.includes(toolName)) {
    fail(
      `root command requires a tool outside the original profile: ${toolName}`,
    );
  }
}

try {
  assertSessionSecurityContract({
    manifestSecurity: releaseManifest.session_security,
    statusCommand: readFileSync(
      resolve(root, "commands", "orgx-status.md"),
      "utf8",
    ),
    chronicleCommand: readFileSync(
      resolve(root, "commands", "orgx-operator-chronicle.md"),
      "utf8",
    ),
  });
} catch (error) {
  fail(error instanceof Error ? error.message : String(error));
}

const readme = readFileSync(resolve(root, "README.md"), "utf8");
const [originalSection, consentSection] = readme
  .split("## User-invoked workflows")[0]
  .split("**Fresh OAuth consent**");
if (!originalSection.includes("**Existing grants**") || !consentSection)
  fail("README must distinguish existing grants from fresh OAuth consent");
const listedTools = (section) =>
  Array.from(section.matchAll(/^- `(orgx_[a-z_]+)`$/gmu), (match) => match[1]);
assertSameMembers(
  listedTools(originalSection),
  originalProfileTools,
  "README existing grants",
);
assertSameMembers(
  listedTools(consentSection),
  freshConsentTools,
  "README fresh consent",
);
if (readme.includes("- `orgx_bootstrap`")) {
  fail("README must not advertise stateful orgx_bootstrap");
}
if (!readme.includes("Standard OrgX MCP usage may be recorded")) {
  fail("README must disclose standard hosted OrgX MCP usage recording");
}

const publicCopyPaths = [
  paths.package,
  paths.manifest,
  paths.marketplace,
  paths.releaseManifest,
  resolve(root, "README.md"),
  resolve(root, "commands", "orgx-status.md"),
  resolve(root, "commands", "orgx-operator-chronicle.md"),
  resolve(root, "skills", "orgx-setup", "SKILL.md"),
  paths.submission,
  resolve(root, "docs", "release-checklist.md"),
];
const overbroadAccessClaim = /seven[^\n]*read tools|directory-safe read/iu;
for (const path of publicCopyPaths) {
  if (overbroadAccessClaim.test(readFileSync(path, "utf8"))) {
    fail(`overbroad access claim found in ${relative(root, path)}`);
  }
}
const expectedFingerprint = expectedManifestFingerprint(releaseManifest);
if (releaseManifest.manifest_fingerprint !== expectedFingerprint) {
  fail(
    `release manifest fingerprint mismatch; expected ${expectedFingerprint}`,
  );
}

const submission = readFileSync(paths.submission, "utf8");
for (const expectedUrl of [
  "https://claude.ai/admin-settings/directory/submissions/plugins/new",
  "https://platform.claude.com/plugins/submit",
  "https://support.claude.com/en/articles/13145358-anthropic-software-directory-policy",
]) {
  if (!submission.includes(expectedUrl))
    fail(`submission runbook missing ${expectedUrl}`);
}
if (submission.includes("https://claude.ai/settings/plugins/submit")) {
  fail("submission runbook contains a stale plugin portal path");
}

for (const path of listFiles(root)) {
  const relativePath = relative(root, path);
  if (/\.(pem|key|p12|pfx|env)$/u.test(path)) {
    fail(`credential-like file must not be present: ${relativePath}`);
  }
}

console.log("verify-plugin: ok");
console.log(`manifest: ${manifest.name}@${manifest.version}`);
console.log(`loaded commands: ${commandFiles.length}`);
console.log(`loaded skills: ${skillFiles.length}`);
console.log(`mcp server: ${orgxServer.url}`);
console.log(
  `release manifest: ${releaseManifest.manifest_fingerprint} (unsigned)`,
);
