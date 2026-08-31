import assert from "node:assert/strict";
import { wrapWithParam } from "./wrap-param.ts";

const wrapped = wrapWithParam('{"Lactation":"0","AppointmentType":""}');
assert.equal(
  wrapped,
  `{
    "param": {
        "Lactation": "0",
        "AppointmentType": ""
    }
}`,
);

const already = wrapWithParam('{"param":{"Lactation":"0"}}');
assert.equal(
  already,
  `{
    "param": {
        "Lactation": "0"
    }
}`,
);

JSON.parse(wrapped);
console.log("wrap-param tests passed");
