import { NextResponse } from "next/server";

const ALLOWED = new Set(["GET", "POST", "PUT", "PATCH", "DELETE"]);

export async function POST(request: Request) {
  let payload: { url?: string; method?: string; body?: string };
  try {
    payload = (await request.json()) as { url?: string; method?: string; body?: string };
  } catch {
    return NextResponse.json({ error: "คำขอไม่ถูกต้อง" }, { status: 400 });
  }

  const url = payload.url?.trim() ?? "";
  const method = (payload.method ?? "POST").toUpperCase();

  if (!ALLOWED.has(method)) {
    return NextResponse.json({ error: "method ไม่รองรับ" }, { status: 400 });
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return NextResponse.json({ error: "URL ไม่ถูกต้อง" }, { status: 400 });
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return NextResponse.json({ error: "ใช้ได้เฉพาะ http และ https" }, { status: 400 });
  }

  try {
    const upstream = await fetch(parsed.toString(), {
      method,
      headers:
        method === "GET" || method === "DELETE"
          ? { Accept: "application/json, text/plain, */*" }
          : {
              Accept: "application/json, text/plain, */*",
              "Content-Type": "application/json",
            },
      body: method === "GET" || method === "DELETE" ? undefined : payload.body,
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });

    const text = await upstream.text();
    return NextResponse.json({
      status: upstream.status,
      statusText: upstream.statusText,
      body: text,
    });
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : "ยิงไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
