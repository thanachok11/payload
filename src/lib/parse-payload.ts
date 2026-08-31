export type JsonValue =
  | null
  | boolean
  | number
  | string
  | JsonValue[]
  | { [key: string]: JsonValue };

export type ParseResult = {
  value: JsonValue;
  source: "json" | "fetch" | "har" | "form";
  label: string;
};

function tryParseJson(text: string): JsonValue | undefined {
  try {
    return JSON.parse(text) as JsonValue;
  } catch {
    return undefined;
  }
}

function unescapeJsString(raw: string): string {
  return raw
    .replace(/\\n/g, "\n")
    .replace(/\\r/g, "\r")
    .replace(/\\t/g, "\t")
    .replace(/\\"/g, '"')
    .replace(/\\'/g, "'")
    .replace(/\\\\/g, "\\");
}

function extractFetchBody(source: string): string | undefined {
  const bodyMatch = source.match(
    /\bbody\s*:\s*(?:JSON\.stringify\s*\(\s*([\s\S]*?)\s*\)|(["'`])([\s\S]*?)\2)/,
  );
  if (!bodyMatch) return undefined;
  if (bodyMatch[1]) {
    const inner = bodyMatch[1].trim();
    const parsed = tryParseJson(inner);
    if (parsed !== undefined) return JSON.stringify(parsed);
    return inner;
  }
  if (bodyMatch[3] !== undefined) return unescapeJsString(bodyMatch[3]);
  return undefined;
}

function isHar(data: unknown): data is {
  log?: { entries?: Array<{ request?: { postData?: { text?: string }; url?: string } }> };
} {
  return Boolean(data && typeof data === "object" && "log" in data);
}

function parseFormBody(text: string): JsonValue | undefined {
  if (!text.includes("=") || text.trim().startsWith("{") || text.trim().startsWith("[")) {
    return undefined;
  }
  try {
    const params = new URLSearchParams(text);
    const obj: Record<string, JsonValue> = {};
    let count = 0;
    for (const [key, value] of params.entries()) {
      count += 1;
      const nested = tryParseJson(value);
      obj[key] = nested !== undefined ? nested : value;
    }
    if (count === 0) return undefined;
    return obj;
  } catch {
    return undefined;
  }
}

export function parsePayloadInput(raw: string): ParseResult {
  const text = raw.trim();
  if (!text) {
    throw new Error("วาง JSON, Copy as fetch, หรือไฟล์ HAR ก่อน");
  }

  const asJson = tryParseJson(text);
  if (asJson !== undefined) {
    if (isHar(asJson)) {
      const entries = asJson.log?.entries ?? [];
      const withBody = entries
        .map((entry) => entry.request?.postData?.text)
        .find((body) => body && body.trim().length > 0);
      if (!withBody) {
        throw new Error("HAR นี้ไม่มี request body");
      }
      const nested = tryParseJson(withBody);
      return {
        value: nested ?? withBody,
        source: "har",
        label: "Request body จาก HAR",
      };
    }
    return { value: asJson, source: "json", label: "JSON object" };
  }

  const fetchBody = extractFetchBody(text);
  if (fetchBody !== undefined) {
    const nested = tryParseJson(fetchBody);
    return {
      value: nested ?? fetchBody,
      source: "fetch",
      label: "Body จาก Copy as fetch",
    };
  }

  const form = parseFormBody(text);
  if (form !== undefined) {
    return { value: form, source: "form", label: "Form / query parameters" };
  }

  throw new Error("อ่านค่าไม่สำเร็จ — ต้องเป็น JSON, fetch snippet, HAR, หรือ form body");
}

export const SAMPLE_PAYLOAD = `{
  "orderId": "ORD-20491",
  "customer": {
    "id": 8821,
    "name": "Thanachok",
    "tier": "gold"
  },
  "items": [
    { "sku": "KB-87", "qty": 1, "price": 2490 },
    { "sku": "MS-12", "qty": 2, "price": 890 }
  ],
  "meta": {
    "source": "devtools-payload",
    "copiedAt": "2026-08-31T03:57:00Z"
  }
}`;
