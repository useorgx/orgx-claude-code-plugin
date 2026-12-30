import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const bundle = resolve(dirname(fileURLToPath(import.meta.url)), "..", "directory");
const read = (path) => readFileSync(resolve(bundle, path), "utf8");
const skill = (name) => read(`skills/${name}/SKILL.md`);

// Test version: removes everything the directory's text check lists. The full
// bundle and its tests are in 4ee00fa (v1.2.10).
test("the manifest holds no web address and shows the listing's name", () => {
  const source = read(".claude-plugin/plugin.json");
  const { version, ...listing } = JSON.parse(source);
  assert.match(version, /^\d+\.\d+\.\d+$/u);
  assert.deepEqual(listing, {
    name: "orgx-work-brief",
    displayName: "Orgx Work Brief",
    description: "Check initiative progress, review team priorities and attach evidence to existing OrgX work.",
    author: { name: "useorgx.com" },
    icon: "./.claude-plugin/icon.png",
    license: "MIT",
  });
  assert.doesNotMatch(source, /:\/\/|www\.|@/u);
});

test("the bundled text has nothing the directory's text check lists", () => {
  const files = ["README.md", ...readdirSync(resolve(bundle, "skills")).map((id) => `skills/${id}/SKILL.md`)];
  const listed = /:\/\/|www\.|```|\bnpm\b|\bnpx\b|\bcurl\b|\binstall|\bdownload|\$[A-Z{]|CLAUDE\.md|SessionStart|(?:^|\s)--[a-z]|&#|\]\(|orgx_start_agent_task/imu;
  for (const file of files) assert.doesNotMatch(read(file), listed, file);
});

test("the listing guide covers every shipped skill under the published plugin name", () => {
  const { name } = JSON.parse(read(".claude-plugin/plugin.json"));
  const guide = read("README.md");
  for (const id of readdirSync(resolve(bundle, "skills"))) {
    assert.ok(guide.includes(`/${name}:${id}`), id);
  }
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
});

test("all eight skills use tools declared for the Claude Code profile", () => {
  const manifest = JSON.parse(read("../plugin.manifest.json"));
  assert.equal(manifest.mcp_contract.profile, "claude-code");
  const names = readdirSync(resolve(bundle, "skills"));
  assert.equal(names.length, 8);
  const required = new Set();
  for (const name of names) {
    const text = skill(name);
    for (const id of text.match(/\borgx_[a-z0-9_]+\b/gu) ?? []) {
      assert.ok(manifest.mcp_tools.includes(id), name + " needs " + id);
      required.add(id);
    }
  }
  assert.equal(required.size, 8);
  for (const name of ["plan-goal", "save-decision"]) {
    assert.match(skill(name), /reconnect OrgX/u, name);
  }
});

test("planning never starts work, and a plan is confirmed before it is saved", () => {
  const text = skill("plan-goal");
  assert.match(text, /After the user confirms, call `orgx_create_initiative_hierarchy` once/u);
  assert.match(text, /Never launch the initiative or start a task/u);
  assert.doesNotMatch(text, /orgx_start_agent_task|orgx_launch_initiative/u);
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

