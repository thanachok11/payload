export function wrapWithParam(raw: string): string {
  const text = raw.trim();
  if (!text) {
    throw new Error("วาง payload ก่อน");
  }
  if (/^\{\{\s*param\b/i.test(text)) {
    return text;
  }

  let body = text;
  try {
    body = JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    body = text;
  }

  return `{{param\n${body}\n}}`;
}
