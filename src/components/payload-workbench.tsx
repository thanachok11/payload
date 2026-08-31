"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CollectionsPanel } from "@/components/collections-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  createCollection,
  createRequest,
  loadCollections,
  saveCollections,
  type Collection,
} from "@/lib/collections-storage";
import { cn, methodClass } from "@/lib/utils";
import { wrapWithParam } from "@/lib/wrap-param";

const SAMPLE = `{
    "ContextKey": "ReU",
    "ComputerLocation": "com1",
    "ListOfStoreCode": [
        "PHA1"
    ]
}`;

function prettyResponse(raw: string): string {
  try {
    return JSON.stringify(JSON.parse(raw), null, 4);
  } catch {
    return raw;
  }
}

export function PayloadWorkbench() {
  const [method, setMethod] = useState("POST");
  const [url, setUrl] = useState("");
  const [raw, setRaw] = useState(SAMPLE);
  const [sending, setSending] = useState(false);
  const [response, setResponse] = useState<{ status: number; statusText: string; body: string } | null>(
    null,
  );
  const [sendError, setSendError] = useState<string | null>(null);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [ready, setReady] = useState(false);
  const [saveName, setSaveName] = useState("");
  const [saveCollectionId, setSaveCollectionId] = useState("");
  const [activeRequestId, setActiveRequestId] = useState<string | null>(null);

  useEffect(() => {
    const stored = loadCollections();
    setCollections(stored);
    setSaveCollectionId(stored[0]?.id ?? "");
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    saveCollections(collections);
  }, [collections, ready]);

  function updateCollections(next: Collection[]) {
    setCollections(next);
    if (saveCollectionId && !next.some((item) => item.id === saveCollectionId)) {
      setSaveCollectionId(next[0]?.id ?? "");
    }
  }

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
    if (!url.trim()) {
      toast.error("วาง URL ก่อน");
      return;
    }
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

  function handleSave(forceNew = false) {
    const name = saveName.trim();
    if (!name) {
      toast.error("ตั้งชื่อคำขอก่อนบันทึก");
      return;
    }
    let targetId = saveCollectionId;
    let next = collections;
    if (!targetId) {
      const folder = createCollection("My Collection");
      next = [...collections, folder];
      targetId = folder.id;
      setSaveCollectionId(folder.id);
    }
    const existing = forceNew
      ? undefined
      : next.find((collection) => collection.id === targetId)?.requests.find((request) => request.id === activeRequestId);

    if (existing) {
      updateCollections(
        next.map((collection) =>
          collection.id === targetId
            ? {
                ...collection,
                requests: collection.requests.map((request) =>
                  request.id === existing.id
                    ? { ...request, name, method, url, raw, updatedAt: Date.now() }
                    : request,
                ),
              }
            : collection,
        ),
      );
      toast.success("อัปเดตคำขอแล้ว");
      return;
    }

    const request = createRequest({ name, method, url, raw });
    updateCollections(
      next.map((collection) =>
        collection.id === targetId
          ? { ...collection, requests: [request, ...collection.requests] }
          : collection,
      ),
    );
    setActiveRequestId(request.id);
    toast.success("บันทึกใน collection แล้ว");
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
      <CollectionsPanel
        collections={collections}
        activeRequestId={activeRequestId}
        onCreateCollection={(name) => {
          const folder = createCollection(name);
          updateCollections([...collections, folder]);
          setSaveCollectionId(folder.id);
        }}
        onRenameCollection={(id, name) => {
          updateCollections(
            collections.map((collection) =>
              collection.id === id ? { ...collection, name: name.trim() || collection.name } : collection,
            ),
          );
        }}
        onDeleteCollection={(id) => {
          updateCollections(collections.filter((collection) => collection.id !== id));
          if (activeRequestId) {
            const stillThere = collections
              .filter((collection) => collection.id !== id)
              .some((collection) => collection.requests.some((request) => request.id === activeRequestId));
            if (!stillThere) setActiveRequestId(null);
          }
        }}
        onLoadRequest={(collectionId, request) => {
          setMethod(request.method);
          setUrl(request.url);
          setRaw(request.raw);
          setActiveRequestId(request.id);
          setSaveName(request.name);
          setSaveCollectionId(collectionId);
          toast.success(`โหลด “${request.name}” แล้ว`);
        }}
        onDeleteRequest={(collectionId, requestId) => {
          updateCollections(
            collections.map((collection) =>
              collection.id === collectionId
                ? { ...collection, requests: collection.requests.filter((request) => request.id !== requestId) }
                : collection,
            ),
          );
          if (activeRequestId === requestId) setActiveRequestId(null);
        }}
      />

      <div className="space-y-4">
      <div className="flex flex-col gap-2 rounded-xl bg-card p-3 ring-1 ring-foreground/10 sm:flex-row sm:items-center">
        <select
          aria-label="HTTP method"
          value={method}
          onChange={(event) => setMethod(event.target.value)}
          className={cn("h-9 rounded-lg border-0 px-2.5 text-sm font-semibold", methodClass(method))}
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
          className="h-9 bg-muted/60 font-mono text-xs sm:flex-1"
          placeholder="วาง URL ที่จะยิง"
        />
        <Button
          type="button"
          className="h-9 px-4"
          onClick={() => void send()}
          disabled={sending || Boolean(output.error) || !url.trim()}
        >
          {sending ? "กำลังยิง..." : "Send"}
        </Button>
      </div>

      <div className="flex flex-col gap-2 rounded-xl bg-secondary/70 p-3 ring-1 ring-foreground/8 sm:flex-row sm:items-center">
        <Input
          value={saveName}
          onChange={(event) => setSaveName(event.target.value)}
          aria-label="ชื่อคำขอที่จะบันทึก"
          className="h-9 bg-card"
          placeholder="ชื่อคำขอ เช่น login"
        />
        <select
          aria-label="Collection ที่จะบันทึก"
          value={saveCollectionId}
          onChange={(event) => setSaveCollectionId(event.target.value)}
          className="h-9 rounded-lg border border-input bg-card px-2.5 text-sm sm:max-w-56"
        >
          {collections.length === 0 ? <option value="">จะสร้าง My Collection ให้</option> : null}
          {collections.map((collection) => (
            <option key={collection.id} value={collection.id}>
              {collection.name}
            </option>
          ))}
        </select>
        <Button type="button" variant="secondary" className="h-9" onClick={() => handleSave()} disabled={!saveName.trim()}>
          {activeRequestId ? "Update" : "Save"}
        </Button>
        {activeRequestId ? (
          <Button type="button" variant="ghost" className="h-9" disabled={!saveName.trim()} onClick={() => handleSave(true)}>
            Save as new
          </Button>
        ) : null}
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
            </div>
            {output.error ? (
              <p className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-sm text-destructive">
                {output.error}
              </p>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium">หลังเติม param</p>
                  <Button
                    type="button"
                    size="sm"
                    disabled={!output.text}
                    onClick={() =>
                      void navigator.clipboard
                        .writeText(output.text)
                        .then(() => toast.success("คัดลอกก้อน param แล้ว"))
                    }
                  >
                    Copy param
                  </Button>
                </div>
                <pre className="max-h-48 overflow-auto rounded-lg bg-muted p-3 font-mono text-xs leading-5">
                  {output.text}
                </pre>
              </div>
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
              <Badge
                className={
                  response.status >= 200 && response.status < 300
                    ? "bg-emerald-100 text-emerald-800"
                    : response.status >= 400
                      ? "bg-rose-100 text-rose-800"
                      : "bg-amber-100 text-amber-800"
                }
              >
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
              <pre className="max-h-[28rem] overflow-auto rounded-lg bg-slate-900 p-3 font-mono text-xs leading-5 text-slate-100">
                {prettyResponse(response.body) || "(ว่าง)"}
              </pre>
            ) : (
              <div className="rounded-lg border border-dashed border-primary/25 bg-primary/5 px-4 py-12 text-center text-sm text-muted-foreground">
                กด Send เพื่อยิงคำขอ
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      </div>
    </div>
  );
}
