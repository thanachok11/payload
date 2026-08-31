export function wrapWithParam(raw: string): string {
  let text = raw.trim();
  if (!text) {
    throw new Error("วาง payload ก่อน");
  }
  if (/^\{\{\s*param\b/i.test(text)) {
    text = text.replace(/^\{\{\s*param\b/i, "").trim();
    if (text.endsWith("}}")) {
      text = text.slice(0, -2).trim();
    }
  }

  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new Error("ต้องเป็น JSON ที่ถูกต้อง");
  }

  const inner =
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    Object.keys(value).length === 1 &&
    "param" in value
      ? (value as { param: unknown }).param
      : value;

  return JSON.stringify({ param: inner }, null, 4);
}
