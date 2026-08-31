"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { SAMPLE_PARTIAL_APPOINTMENT } from "@/lib/appointment-schema";
import { payloadToValidJson } from "@/lib/copy-json";

export function PayloadWorkbench() {
  const [raw, setRaw] = useState(SAMPLE_PARTIAL_APPOINTMENT);
  const output = useMemo(() => {
    try {
      return { json: payloadToValidJson(raw), error: null };
    } catch (cause) {
      return {
        json: "",
        error: cause instanceof Error ? cause.message : "parse failed",
      };
    }
  }, [raw]);

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>วาง payload</CardTitle>
          <CardDescription>วาง JSON หรือบล็อก {`{{param ... }}`} ก็ได้</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={raw}
            onChange={(event) => setRaw(event.target.value)}
            className="min-h-80 font-mono text-xs"
            placeholder='{"HN":""}'
            aria-label="Request payload"
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setRaw(SAMPLE_PARTIAL_APPOINTMENT)}>
              ตัวอย่าง
            </Button>
            <Button type="button" variant="outline" onClick={() => setRaw("")}>
              ล้าง
            </Button>
          </div>
          {output.error ? (
            <p className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {output.error}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>JSON ที่จะคัดลอก</CardTitle>
          <CardDescription>เติมฟิลด์นัดหมายที่ขาด แล้วจัดเป็น JSON ที่ parse ได้</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {output.json ? (
            <>
              <pre className="max-h-80 overflow-auto rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-5">
                {output.json}
              </pre>
              <Button
                type="button"
                onClick={() =>
                  void navigator.clipboard.writeText(output.json).then(() => toast.success("คัดลอก JSON แล้ว"))
                }
              >
                Copy JSON
              </Button>
            </>
          ) : (
            <div className="rounded-lg border border-dashed px-4 py-12 text-center text-sm text-muted-foreground">
              วาง payload ด้านซ้ายก่อน
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
