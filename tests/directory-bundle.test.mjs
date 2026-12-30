import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { test } from "node:test";

// Temporary: finds which change Claude's directory refuses. The bundle is the
// live v1.0.0 (13c4976) with the version raised and one
// sentence added to attach-output, to see if any text change is refused. The
// v1.2.8 bundle and tests are in 2f03426, the full v1.2.6 ones in 1c76b8c.
const VERSION = "1.2.9";
const ADDED =
  " After saving the link, OrgX may send the output's name, type, URL and linked work ID to a model provider for an automatic check, which may incur costs. Say so before asking.";
const LIVE_SHA256 = {
  "directory/.claude-plugin/icon.png":
    "1b1d517f96bddc42f87d700d4600d4da80b7d58b337d6da163771b50a530ab04",
  "directory/.claude-plugin/plugin.json":
    "afe2dfd5daa14275a74effce1a2e84ee25bde03a8a09c6247670f81bfa074bd1",
  "directory/.mcp.json":
    "5f7caa0804608f9e159ad515516cb782db29fd768e8ff74e9031ccc12b3681b9",
  "directory/LICENSE":
    "d288aa550caea778c7e32e85f479c1f0eff0d51ca529e88ffb883216d475bc88",
  "directory/README.md":
    "cb15a18f7647ae1fada93939c0431098640d154d3650f0756ed2972b30fc2502",
  "directory/skills/attach-output/SKILL.md":
    "e250ab9a5515448bb29d2c5217c14386e59895ad85b766968a96ab840749fb88",
  "directory/skills/brief/SKILL.md":
    "d0c6443e35dce07b9918e70f86fc1b083410e1dbcecc1a2f73f75301f6523423",
  "directory/skills/status/SKILL.md":
    "c99e00a37dc50f0e6650b5c0b04ef77d2aa36cc8e6f75ec83a8f8221d0c97a0c",
};

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = `${dir}/${name}`;
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

test("the bundle is the live v1.0.0 with a new version and one added sentence", () => {
  assert.deepEqual(walk("directory").sort(), Object.keys(LIVE_SHA256).sort());
  for (const [path, expected] of Object.entries(LIVE_SHA256)) {
    let body = readFileSync(path);
    if (path.endsWith("plugin.json")) {
      const text = body.toString("utf8");
      assert.ok(text.includes(`"version": "${VERSION}"`));
      body = Buffer.from(
        text.replace(`"version": "${VERSION}"`, '"version": "1.0.0"'),
      );
    }
    if (path.endsWith("attach-output/SKILL.md")) {
      const text = body.toString("utf8");
      assert.equal(text.split(ADDED).length, 2);
      body = Buffer.from(text.replace(ADDED, ""));
    }
    assert.equal(createHash("sha256").update(body).digest("hex"), expected, path);
  }
});
