import assert from "node:assert/strict";
import { parsePayloadInput } from "./parse-payload.ts";

const json = parsePayloadInput('{"a":1}');
assert.equal(json.source, "json");
assert.deepEqual(json.value, { a: 1 });

const wrapped = parsePayloadInput('{{param\n{"HN":"20281/69"}\n}}');
assert.deepEqual(wrapped.value, { HN: "20281/69" });

const fetchSnippet = `fetch("https://api.example.com/orders", {
  method: "POST",
  body: JSON.stringify({"orderId":"ORD-1"})
});`;
const fromFetch = parsePayloadInput(fetchSnippet);
assert.equal(fromFetch.source, "fetch");
assert.deepEqual(fromFetch.value, { orderId: "ORD-1" });

const har = {
  log: {
    entries: [
      {
        request: {
          url: "https://api.example.com",
          postData: { text: '{"ok":true}' },
        },
      },
    ],
  },
};
const fromHar = parsePayloadInput(JSON.stringify(har));
assert.equal(fromHar.source, "har");
assert.deepEqual(fromHar.value, { ok: true });

const form = parsePayloadInput("foo=bar&count=2");
assert.equal(form.source, "form");
assert.deepEqual(form.value, { foo: "bar", count: 2 });

console.log("parse-payload tests passed");
