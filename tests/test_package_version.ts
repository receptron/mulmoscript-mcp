import test from "node:test";
import assert from "node:assert";

import { packageVersionFrom } from "../src/package_version";

const SOURCE = "/pkg/package.json";

test("returns the version of a package.json object", () => {
  assert.strictEqual(packageVersionFrom({ name: "x", version: "0.2.0" }, SOURCE), "0.2.0");
  assert.strictEqual(packageVersionFrom({ version: "1.0.0-beta.1" }, SOURCE), "1.0.0-beta.1");
});

test("refuses what is not a JSON object, naming the file", () => {
  [null, undefined, "0.2.0", 2, true, [], ["0.2.0"]].forEach((json) => {
    assert.throws(() => packageVersionFrom(json, SOURCE), { message: `${SOURCE} is not a JSON object` });
  });
});

test("refuses a missing, empty or non-string version, naming the file", () => {
  [{}, { version: "" }, { version: "  " }, { version: 2 }, { version: null }, { version: ["0.2.0"] }, { Version: "0.2.0" }].forEach((json) => {
    assert.throws(() => packageVersionFrom(json, SOURCE), { message: `${SOURCE} has no version string` });
  });
});
