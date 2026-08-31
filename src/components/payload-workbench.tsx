"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { JsonTree } from "@/components/json-tree";
import { parsePayloadInput } from "@/lib/parse-payload";
import { SAMPLE_PARTIAL_APPOINTMENT, completeAgainstSchema } from "@/lib/appointment-schema";

export function PayloadWorkbench() {
  const [raw, setRaw] = useState(SAMPLE_PARTIAL_APPOINTMENT);
  const parsed = useMemo(() => {
    try {
      return { ok: true as const, result: parsePayloadInput(raw), error: null };
    } catch (cause) {
      return {
        ok: false as const,
        result: null,
        error: cause instanceof Error ? cause.message : "parse failed",
      };
    }
  }, [raw]);

  const completed = useMemo(() => {
    if (!parsed.result) return null;
    return completeAgainstSchema(parsed.result.value);
  }, [parsed.result]);

  const filledKeys = useMemo(() => new Set(completed?.missing ?? []), [completed]);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <Card>
        <CardHeader>
          <CardTitle>วาง Payload</CardTitle>
          <CardDescription>
            วางก้อนจาก Network ได้แม้จะขาดฟิลด์ว่าง — ระบบเติม param ตาม schema นัดหมายให้ครบก่อนคัดลอก
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={raw}
            onChange={(event) => setRaw(event.target.value)}
            className="min-h-72 font-mono text-xs"
            placeholder='{"HN":"","ContextKey":"ReU"}'
            aria-label="Request payload"
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setRaw(SAMPLE_PARTIAL_APPOINTMENT)}>
              ตัวอย่างที่ขาดฟิลด์
            </Button>
            <Button type="button" variant="outline" onClick={() => setRaw("")}>
              ล้าง
            </Button>
            <label className="inline-flex h-8 cursor-pointer items-center rounded-lg bg-secondary px-2.5 text-sm font-medium text-secondary-foreground">
              <input
                type="file"
                accept=".har,.json,application/json"
                className="sr-only"
                onChange={async (event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  setRaw(await file.text());
                  event.target.value = "";
                }}
              />
              เปิดไฟล์ HAR
            </label>
          </div>
          {parsed.error ? (
            <p className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
              {parsed.error}
            </p>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle>ก้อนเต็มหลังเติม param</CardTitle>
            <CardDescription>
              แถวสีเหลืองคือฟิลด์ที่ต้นทางไม่มี Chrome มักไม่ส่ง string ว่าง / array ว่าง / false มาด้วย
            </CardDescription>
          </div>
          {completed ? (
            <Badge variant={completed.missing.length ? "secondary" : "outline"}>
              ขาด {completed.missing.length} ฟิลด์
            </Badge>
          ) : (
            <Badge variant="outline">รอข้อมูล</Badge>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {completed ? (
            <>
              {completed.missing.length > 0 ? (
                <p className="rounded-md border bg-muted/40 px-3 py-2 text-xs leading-6 text-muted-foreground">
                  เติมแล้ว: {completed.missing.join(", ")}
                </p>
              ) : (
                <p className="text-xs text-muted-foreground">ครบตาม schema นัดหมายแล้ว</p>
              )}
              <JsonTree value={completed.filled} filledKeys={filledKeys} />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={() =>
                    void navigator.clipboard
                      .writeText(JSON.stringify(completed.filled, null, 2))
                      .then(() => toast.success("คัดลอกก้อนที่เติมครบแล้ว"))
                  }
                >
                  Copy object ครบฟิลด์
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    void navigator.clipboard
                      .writeText(JSON.stringify(completed.filled))
                      .then(() => toast.success("คัดลอกแบบบรรทัดเดียวแล้ว"))
                  }
                >
                  Copy value
                </Button>
              </div>
            </>
          ) : (
            <div className="rounded-lg border border-dashed px-4 py-12 text-center text-sm text-muted-foreground">
              ยังไม่มี object ให้คัดลอก วาง payload ด้านซ้ายก่อน
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function ChromeNotes() {
  return (
    <Tabs defaultValue="missing">
      <TabsList className="mb-4">
        <TabsTrigger value="missing">ทำไมขาด param</TabsTrigger>
        <TabsTrigger value="why">เมนู Copy object</TabsTrigger>
        <TabsTrigger value="workaround">ทางลัดใน Chrome</TabsTrigger>
      </TabsList>
      <TabsContent value="missing" className="space-y-3 text-sm leading-7 text-muted-foreground">
        <p>
          ก้อนที่เห็นใน Network มักเหลือแค่ฟิลด์ที่มีค่า เช่น HN, ช่วงวันที่, ContextKey
          ฝั่ง API นัดหมายยังคาดหวังฟิลด์ว่างทั้งก้อน เช่น ClinicName, ListOfHN, IsHNCheckFlag
        </p>
        <p>
          Tree view ของ DevTools ไม่แสดงหรือไม่คัดลอก property ที่เป็น string ว่าง, array ว่าง, หรือ false
          พอปก Copy จึงได้ object ไม่ครบ แล้วยิงค้นหาแล้วเงื่อนไขหาย
        </p>
        <p>
          วางก้อนที่ขาดมาที่นี่ ระบบเติมฟิลด์ตาม schema นัดหมายโดยไม่ทับค่าที่มีอยู่ แล้วคัดลอกทั้งก้อนได้
        </p>
      </TabsContent>
      <TabsContent value="why" className="space-y-3 text-sm leading-7 text-muted-foreground">
        <p>
          เมนู Copy object ที่เคยกดได้บนก้อน Request Body ทั้งก้อนหายไปหลัง Chrome ปรับ UI ของแท็บ Network
        </p>
        <p>
          แท็บ Payload ถูกแยกออกจาก Headers และ Tree view ตัวใหม่ให้ root เป็น container แสดงผลอย่างเดียว
        </p>
      </TabsContent>
      <TabsContent value="workaround" className="space-y-3 text-sm leading-7 text-muted-foreground">
        <p>
          ใน DevTools: คลิกขวาชื่อ request ด้านซ้าย เลือก Copy → Copy request value หรือ Copy as fetch แล้วนำมาวางที่นี่
        </p>
      </TabsContent>
    </Tabs>
  );
}
