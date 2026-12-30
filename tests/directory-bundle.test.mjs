import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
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

test("Claude can load the read-only skills, and attaching stays user-invoked", () => {
  for (const name of ["brief", "status"]) {
    assert.doesNotMatch(skill(name), /disable-model-invocation/u, name);
    assert.doesNotMatch(skill(name), /orgx_update_work/u, name);
    assert.match(skill(name), /Never approve, reject or answer a decision/u, name);
  }
  assert.match(skill("attach-output"), /^disable-model-invocation: true$/mu);
  assert.match(skill("attach-output"), /ask for confirmation before writing/u);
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

test("the bundle uses the connector's own address, so both listings show one set of tools", () => {
  const servers = JSON.parse(read(".mcp.json")).mcpServers;
  assert.equal(servers.orgx.url, "https://mcp.useorgx.com/claude");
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

test("README pictures are in the bundle", () => {
  for (const [, path] of read("README.md").matchAll(/!\[[^\]]+\]\(([^)]+)\)/gu)) {
    assert.ok(readFileSync(resolve(bundle, path)).length > 0, path);
  }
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
