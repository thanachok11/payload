"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { JsonTree } from "@/components/json-tree";
import { parsePayloadInput, SAMPLE_PAYLOAD } from "@/lib/parse-payload";

export function PayloadWorkbench() {
  const [raw, setRaw] = useState(SAMPLE_PAYLOAD);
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

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <Card>
        <CardHeader>
          <CardTitle>วาง Payload</CardTitle>
          <CardDescription>
            รองรับ JSON, ข้อความจาก Copy as fetch, form body, และไฟล์ HAR ที่มี request body
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Textarea
            value={raw}
            onChange={(event) => setRaw(event.target.value)}
            className="min-h-72 font-mono text-xs"
            placeholder='{"userId": 1}'
            aria-label="Request payload"
          />
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" onClick={() => setRaw(SAMPLE_PAYLOAD)}>
              ใส่ตัวอย่าง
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
            <CardTitle>Tree view ที่คลิกขวาที่ root ได้</CardTitle>
            <CardDescription>
              Chrome เวอร์ชันใหม่ทำให้ {"{…}"} เป็นแค่ container ไม่มีเมนู Copy object — ที่นี่ใส่ event ไว้ที่ root แล้ว
            </CardDescription>
          </div>
          {parsed.result ? (
            <Badge variant="secondary">{parsed.result.label}</Badge>
          ) : (
            <Badge variant="outline">รอข้อมูล</Badge>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {parsed.result ? (
            <>
              <JsonTree value={parsed.result.value} />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  onClick={() =>
                    void navigator.clipboard
                      .writeText(JSON.stringify(parsed.result.value, null, 2))
                      .then(() => toast.success("คัดลอกทั้งก้อนแล้ว"))
                  }
                >
                  Copy object
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    void navigator.clipboard
                      .writeText(JSON.stringify(parsed.result.value))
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
    <Tabs defaultValue="why">
      <TabsList className="mb-4">
        <TabsTrigger value="why">ทำไมเมนูหาย</TabsTrigger>
        <TabsTrigger value="workaround">ทางลัดใน Chrome</TabsTrigger>
      </TabsList>
      <TabsContent value="why" className="space-y-3 text-sm leading-7 text-muted-foreground">
        <p>
          เมนู Copy object ที่เคยกดได้บนก้อน Request Body ทั้งก้อนหายไปหลัง Chrome ปรับ UI ของแท็บ Network ไม่ใช่เพราะ payload เสีย
        </p>
        <p>
          แท็บ Payload ถูกแยกออกจาก Headers ในเวอร์ชันเก่า Query Parameters กับ body อยู่ใน Headers เดียวกัน และ parser มอง Request Body เป็น object ก้อนเดียว จึงมี context menu ที่ตัวแม่สุดได้
        </p>
        <p>
          Tree view ตัวใหม่เน้นความเร็วในการเรนเดอร์ โดยให้ root {"{…}"} เป็น container แสดงผลอย่างเดียว จึงไม่ได้ใส่ event listener สำหรับคลิกขวาไว้เหมือน property ข้างใน
        </p>
      </TabsContent>
      <TabsContent value="workaround" className="space-y-3 text-sm leading-7 text-muted-foreground">
        <p>
          ถ้ายังอยู่ใน DevTools: คลิกขวาที่ชื่อ request ในแถบซ้าย แล้วเลือก Copy → Copy request value หรือ Copy as fetch จากนั้นวางในเครื่องมือนี้เพื่อ Copy object ทั้งก้อนโดยไม่ต้องลากคลุม View source
        </p>
        <p>
          หรือวาง JSON จาก View source ที่นี่ แล้วคลิกขวาที่แถว root สีเน้น — เมนู Copy object อยู่ที่ตัวแม่เหมือน parser เก่า
        </p>
      </TabsContent>
    </Tabs>
  );
}
