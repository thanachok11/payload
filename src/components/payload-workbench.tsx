"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { wrapWithParam } from "@/lib/wrap-param";

const SAMPLE = `{
    "Lactation": "0",
    "ListOfDataOPDPrescriptRight": [],
    "AppointmentType": "",
    "PregnantFlag": "0"
}`;

export function PayloadWorkbench() {
  const [raw, setRaw] = useState(SAMPLE);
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

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>วาง payload</CardTitle>
          <CardDescription>วางก้อนที่ได้มา ไม่เติมฟิลด์ให้</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={raw}
            onChange={(event) => setRaw(event.target.value)}
            className="min-h-80 font-mono text-xs"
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
          <CardTitle>ผลลัพธ์</CardTitle>
          <CardDescription>จัดเป็น JSON แบบมีคีย์ param และย่อหน้า 4 ช่อง</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {output.text ? (
            <>
              <pre className="max-h-80 overflow-auto rounded-lg border bg-muted/30 p-3 font-mono text-xs leading-5">
                {output.text}
              </pre>
              <Button
                type="button"
                onClick={() =>
                  void navigator.clipboard.writeText(output.text).then(() => toast.success("คัดลอกแล้ว"))
                }
              >
                Copy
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
