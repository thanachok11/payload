"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { wrapWithParam } from "@/lib/wrap-param";

const SAMPLE = `{
    "ContextKey": "ReU",
    "ComputerLocation": "com1",
    "ListOfStoreCode": [
        "PHA1"
    ]
}`;

const DEFAULT_URL =
  "http://localhost:8080/Web-Services/ProductRESTService.svc/MobileGetSwitchStore";

function prettyResponse(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw), null, 4);
  } catch {
    return raw;
  }
}

export function PayloadWorkbench() {
  const [method, setMethod] = useState("POST");
  const [url, setUrl] = useState(DEFAULT_URL);
  const [raw, setRaw] = useState(SAMPLE);
  const [sending, setSending] = useState(false);
  const [response, setResponse] = useState<{ status: number; statusText: string; body: string } | null>(
    null,
  );
  const [sendError, setSendError] = useState<string | null>(null);

  const output = useMemo(() => {
    try {
      return { text: wrapWithParam(raw), error: null };
    } catch (cause) {
      return {
        text: "",
        error: cause instanceof Error ? cause.message : "wrap failed",
      };
    }
  }, [raw]);

  async function send() {
    if (!output.text || output.error) {
      toast.error(output.error || "วาง payload ก่อน");
      return;
    }
    setSending(true);
    setSendError(null);
    try {
      const res = await fetch("/api/proxy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, method, body: output.text }),
      });
      const data = (await res.json()) as {
        error?: string;
        status?: number;
        statusText?: string;
        body?: string;
      };
      if (!res.ok) {
        setResponse(null);
        setSendError(data.error || "ยิงไม่สำเร็จ");
        return;
      }
      setResponse({
        status: data.status ?? res.status,
        statusText: data.statusText ?? "",
        body: data.body ?? "",
      });
    } catch (cause) {
      setResponse(null);
      setSendError(cause instanceof Error ? cause.message : "ยิงไม่สำเร็จ");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <select
          aria-label="HTTP method"
          value={method}
          onChange={(event) => setMethod(event.target.value)}
          className="h-8 rounded-lg border border-input bg-background px-2 text-sm"
        >
          <option>POST</option>
          <option>GET</option>
          <option>PUT</option>
          <option>PATCH</option>
          <option>DELETE</option>
        </select>
        <Input
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          aria-label="Request URL"
          className="font-mono text-xs sm:flex-1"
          placeholder="http://localhost:8080/..."
        />
        <Button type="button" onClick={() => void send()} disabled={sending || Boolean(output.error)}>
          {sending ? "กำลังยิง..." : "Send"}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Body</CardTitle>
            <CardDescription>วาง payload — ตอนยิงจะห่อเป็นคีย์ param ให้อัตโนมัติ</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Textarea
              value={raw}
              onChange={(event) => setRaw(event.target.value)}
              className="min-h-72 font-mono text-xs"
              placeholder="{ }"
              aria-label="Request payload"
            />
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="outline" onClick={() => setRaw(SAMPLE)}>
                ตัวอย่าง
              </Button>
              <Button type="button" variant="outline" onClick={() => setRaw("")}>
                ล้าง
              </Button>
              <Button
                type="button"
                variant="secondary"
                disabled={!output.text}
                onClick={() =>
                  void navigator.clipboard.writeText(output.text).then(() => toast.success("คัดลอก body แล้ว"))
                }
              >
                Copy body
              </Button>
            </div>
            {output.error ? (
              <p className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                {output.error}
              </p>
            ) : (
              <pre className="max-h-48 overflow-auto rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-5">
                {output.text}
              </pre>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
            <div>
              <CardTitle>Response</CardTitle>
              <CardDescription>ผลจาก URL ที่วาง</CardDescription>
            </div>
            {response ? (
              <Badge variant={response.status >= 200 && response.status < 300 ? "secondary" : "outline"}>
                {response.status} {response.statusText}
              </Badge>
            ) : null}
          </CardHeader>
          <CardContent>
            {sending ? (
              <p className="text-sm text-muted-foreground">กำลังยิงคำขอ...</p>
            ) : sendError ? (
              <p className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                {sendError}
              </p>
            ) : response ? (
              <pre className="max-h-[28rem] overflow-auto rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-5">
                {prettyResponse(response.body) || "(ว่าง)"}
              </pre>
            ) : (
              <div className="rounded-lg border border-dashed px-4 py-12 text-center text-sm text-muted-foreground">
                กด Send เพื่อยิงคำขอ
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
