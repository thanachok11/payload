import assert from "node:assert/strict";
import { APPOINTMENT_SEARCH_KEYS, completeAgainstSchema } from "./appointment-schema.ts";
import { parsePayloadInput } from "./parse-payload.ts";

const diff = completeAgainstSchema({
  HN: "20281/69",
  ContextKey: "ReU",
  ExtraField: 1,
});

assert.ok(diff.missing.includes("ClinicName"));
assert.ok(diff.missing.includes("AppointDateTimeFrom"));
assert.equal(diff.filled.HN, "20281/69");
assert.equal(diff.filled.ClinicName, "");
assert.deepEqual(diff.filled.ListOfHN, []);
assert.equal(diff.filled.IsHNCheckFlag, false);
assert.equal(diff.filled.getNoDaySearchSystem, true);
assert.deepEqual(diff.extra, ["ExtraField"]);
assert.equal(diff.filled.ExtraField, 1);
assert.equal(Object.keys(diff.filled).length, APPOINTMENT_SEARCH_KEYS.length + 1);

const wrapped = parsePayloadInput('{{param\n{"HN":"20281/69"}\n}}');
const completed = completeAgainstSchema(wrapped.value);
JSON.parse(JSON.stringify(completed.filled, null, 2));
assert.equal(completed.filled.HN, "20281/69");
assert.equal(completed.filled.ClinicName, "");

console.log("appointment-schema tests passed");
