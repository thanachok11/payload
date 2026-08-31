import assert from "node:assert/strict";
import { wrapWithParam } from "./wrap-param.ts";

const wrapped = wrapWithParam('{"HN":"20281/69"}');
assert.equal(wrapped.startsWith("{{param\n"), true);
assert.equal(wrapped.endsWith("\n}}"), true);
assert.ok(wrapped.includes('"HN": "20281/69"'));
assert.ok(!wrapped.includes("ClinicName"));

const already = "{{param\n{\"a\":1}\n}}";
assert.equal(wrapWithParam(already), already);

console.log("wrap-param tests passed");
