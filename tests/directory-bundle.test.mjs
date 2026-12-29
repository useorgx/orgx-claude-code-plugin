import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const bundle = resolve(dirname(fileURLToPath(import.meta.url)), "..", "directory");
const read = (path) => readFileSync(resolve(bundle, path), "utf8");
const skill = (name) => read(`skills/${name}/SKILL.md`);

test("directory listing keeps its permanent id and shows the OrgX name", () => {
  const manifest = JSON.parse(read(".claude-plugin/plugin.json"));
  assert.equal(manifest.name, "orgx-work-brief");
  assert.equal(manifest.displayName, "OrgX Work Brief");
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
