import { completeAgainstSchema } from "./appointment-schema";
import { parsePayloadInput } from "./parse-payload";

export function payloadToValidJson(raw: string): string {
  const parsed = parsePayloadInput(raw);
  const { filled } = completeAgainstSchema(parsed.value);
  return JSON.stringify(filled, null, 2);
}
