import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const bundle = resolve(dirname(fileURLToPath(import.meta.url)), "..", "directory");
const read = (path) => readFileSync(resolve(bundle, path), "utf8");
const skill = (name) => read(`skills/${name}/SKILL.md`);

test("directory identity matches published v1.0.0, including its implicit display name", () => {
  const manifest = JSON.parse(read(".claude-plugin/plugin.json"));
  assert.equal(manifest.name, "orgx-work-brief");
  assert.equal(Object.hasOwn(manifest, "displayName"), false);
  assert.deepEqual(manifest.author, {
    name: "useorgx.com",
    email: "reviewers@useorgx.com",
    url: "https://useorgx.com",
  });
  assert.match(manifest.description, /\bOrgX\b/u);
  assert.ok(manifest.description.length <= 200);
});

test("manifest links match live v1.0.0 and the guide retains user support and policy links", () => {
  const manifest = JSON.parse(read(".claude-plugin/plugin.json"));
  const { author, homepage, privacyPolicyUrl, ...otherFields } = manifest;
  assert.equal(homepage, "https://useorgx.com");
  assert.equal(author.url, homepage);
  assert.equal(privacyPolicyUrl, homepage + "/privacy");
  assert.doesNotMatch(JSON.stringify(otherFields), /https?:\/\/|www\./iu);
  const guide = read("README.md");
  for (const path of ["support", "privacy", "terms"]) {
    assert.ok(guide.includes(`](${homepage}/${path})`), path);
  }
});

test("the listing keeps its license and discovery keywords", () => {
  const manifest = JSON.parse(read(".claude-plugin/plugin.json"));
  assert.equal(manifest.license, "MIT");
  assert.ok(Array.isArray(manifest.keywords));
  const tags = manifest.keywords.map(tag => tag.trim().toLowerCase());
  assert.ok(tags.includes("orgx") && tags.includes("agent handoffs"));
  assert.ok(!tags.includes("") && new Set(tags).size === tags.length);
});

test("directory skills contain no hard-coded web addresses", () => {
  for (const name of readdirSync(resolve(bundle, "skills"))) {
    assert.doesNotMatch(skill(name), /https?:\/\/|www\./iu, name);
  }
});

test("Claude can load the read-only skills, and attaching stays user-invoked", () => {
  for (const name of ["brief", "status"]) {
    assert.doesNotMatch(skill(name), /disable-model-invocation/u, name);
    assert.doesNotMatch(skill(name), /orgx_update_work/u, name);
    assert.match(skill(name), /Never approve, reject or answer a decision/u, name);
  }
  assert.match(skill("attach-output"), /^disable-model-invocation: true$/mu);
  assert.match(skill("attach-output"), /ask for confirmation before writing/u);
});

test("attaching proof discloses model access and possible costs before confirmation", () => {
  const [, frontmatter, body] = skill("attach-output").split(/^---$/mu);
  const description = frontmatter.match(/^description: (.+)$/mu)?.[1] ?? "";
  const confirmation = body.indexOf("ask for confirmation before writing");
  assert.ok(confirmation >= 0 && confirmation < body.indexOf("orgx_update_work"));
  const notice = body.slice(0, confirmation);
  const docs = read("README.md").match(/^When you attach proof,.+$/mu)?.[0] ?? "";
  for (const copy of [description, notice, docs]) {
    assert.match(copy, /model provider/u);
    assert.match(copy, /may incur costs/u);
  }
  for (const copy of [notice, docs]) {
    assert.match(copy, /name, type, URL and linked work ID/u);
  }
});

test("status finds work by name before reading progress", () => {
  const text = skill("status");
  assert.ok(text.indexOf("orgx_search") < text.indexOf("orgx_get_initiative_progress"));
  assert.match(text, /Never pass a name as an ID/u);
});

test("defining done replaces one list and leaves signed ones alone", () => {
  const text = skill("define-done");
  assert.match(text, /`fields\.metadata\.acceptance_criteria`/u);
  assert.match(text, /show the user what is being dropped/u);
  assert.match(text, /`metadata\.aim\.state` is `signed`/u);
  assert.match(text, /Never sign it for them/u);
  assert.match(text, /Do not start, launch, approve or complete any work/u);
});

test("writes wait for the user's confirmation", () => {
  assert.match(skill("define-done"), /After the user confirms the exact list/u);
  assert.match(skill("save-rule"), /Ask for confirmation before saving/u);
});

test("the directory plugin keeps the complete server declaration from live commit 13c4976", () => {
  const url = "https://mcp.useorgx.com/mcp?profile=claude-code";
  assert.deepEqual(JSON.parse(read(".mcp.json")), { mcpServers: { orgx: { type: "http", url } } });
  assert.ok(read("README.md").includes(url));
  assert.match(read("README.md"), /six additional tools/u);
});

test("all eleven skills use tools declared for the Claude Code profile", () => {
  const manifest = JSON.parse(read("../plugin.manifest.json"));
  assert.equal(manifest.mcp_contract.profile, "claude-code");
  const names = readdirSync(resolve(bundle, "skills"));
  assert.equal(names.length, 11);
  const required = new Set();
  for (const name of names) {
    const text = skill(name);
    for (const id of text.match(/\borgx_[a-z0-9_]+\b/gu) ?? []) {
      assert.ok(manifest.mcp_tools.includes(id), name + " needs " + id);
      required.add(id);
    }
  }
  assert.equal(required.size, 13);
  for (const name of ["plan-goal", "save-decision", "start-work", "run-project"]) {
    assert.match(skill(name), /reconnect OrgX/u, name);
  }
});

test("planning never starts work, and a plan is confirmed before it is saved", () => {
  const text = skill("plan-goal");
  assert.match(text, /After the user confirms, call `orgx_create_initiative_hierarchy` once/u);
  assert.match(text, /Never launch the initiative or start a task/u);
  assert.doesNotMatch(text, /orgx_start_agent_task|orgx_launch_initiative/u);
});

test("starting paid work is typed by the user, estimated, capped and confirmed", () => {
  const text = skill("start-work");
  assert.match(text, /^disable-model-invocation: true$/mu);
  assert.ok(text.indexOf("orgx_estimate_agent_task") < text.indexOf("orgx_start_agent_task"));
  assert.ok(text.indexOf("Ask for a clear yes") < text.indexOf("orgx_start_agent_task"));
  assert.match(text, /`max_cost_usd` set to the limit they agreed/u);
});

test("estimates nest the task ID and approved starts use a top-level task ID", () => {
  for (const name of ["start-work", "run-project"]) {
    const text = skill(name);
    const estimate = text.split("\n").find((line) => line.includes("orgx_estimate_agent_task"));
    const example = estimate?.match(/`(\{.*?\})`/u)?.[1];
    assert.ok(example, name);
    assert.deepEqual(JSON.parse(example), { task: { task_id: "<task UUID>" } }, name);
    assert.match(text, /orgx_start_agent_task` once with (?:the|its) top-level `task_id`/u, name);
  }
});

test("directory updates keep the exact media set Claude serves from v1.0.0", () => {
  // The directory reviews the directory/ subtree. Keep illustrations in docs/.
  const icon = ".claude-plugin/icon.png";
  assert.equal(JSON.parse(read(".claude-plugin/plugin.json")).icon, "./" + icon);
  const assets = [];
  for (const entry of readdirSync(bundle, { recursive: true, withFileTypes: true })) {
    if (entry.isDirectory()) continue;
    const file = resolve(entry.parentPath, entry.name);
    assert.ok(entry.isFile(), file);
    if (!/\.(?:md|json)$/iu.test(entry.name) && entry.name !== "LICENSE") {
      assets.push(file);
    } else if (entry.name.endsWith(".md")) {
      assert.doesNotMatch(readFileSync(file, "utf8"), /!\[|<img\b|\.(?:png|jpe?g|gif|webp|svg|woff2?|otf|ttf)\b/iu, file);
    }
  }
  assert.deepEqual(assets, [resolve(bundle, icon)]);
  // Live commit 13c4976. A deliberate change requires a fresh directory review.
  assert.equal(createHash("sha256").update(readFileSync(assets[0])).digest("hex"),
    "1b1d517f96bddc42f87d700d4600d4da80b7d58b337d6da163771b50a530ab04");
});

test("picking up work reads the record and never settles what is open", () => {
  const text = skill("pick-up");
  assert.ok(text.indexOf("orgx_search") < text.indexOf("orgx_inspect"));
  assert.match(text, /Never present a pending decision as settled/u);
  assert.doesNotMatch(text, /orgx_(?:update_work|capture_decision|start_agent_task)/u);
});

test("a decision is confirmed before it is saved, and saving does not approve it", () => {
  const text = skill("save-decision");
  assert.ok(text.indexOf("ask for confirmation") < text.indexOf("call `orgx_capture_decision` once"));
  assert.match(text, /Saving a decision does not approve it/u);
});

test("the listing says where work across tools is still in beta", () => {
  assert.match(read("README.md"), /picking up work across some pairs of tools is in beta/u);
});

test("running a project is typed by the user, and prices work before starting it", () => {
  const text = skill("run-project");
  assert.match(text, /^disable-model-invocation: true$/mu);
  assert.ok(text.indexOf("orgx_estimate_agent_task") < text.indexOf("orgx_start_agent_task"));
  assert.match(text, /Start nothing the user did not name/u);
  assert.doesNotMatch(text, /orgx_(?:launch_initiative|retry_work|resume_work)/u);
});

test("next moves only suggests, and never pushes paid work", () => {
  const text = skill("next-moves");
  assert.match(text, /changes nothing and starts nothing/u);
  assert.match(text, /Do not suggest paid agent work when/u);
  assert.doesNotMatch(text, /orgx_(?:start_agent_task|update_work|capture_decision)/u);
});
