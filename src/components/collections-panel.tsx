"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn, methodClass } from "@/lib/utils";
import type { Collection, SavedRequest } from "@/lib/collections-storage";

type CollectionsPanelProps = {
  collections: Collection[];
  activeRequestId: string | null;
  onCreateCollection: (name: string) => void;
  onRenameCollection: (id: string, name: string) => void;
  onDeleteCollection: (id: string) => void;
  onLoadRequest: (collectionId: string, request: SavedRequest) => void;
  onDeleteRequest: (collectionId: string, requestId: string) => void;
};

export function CollectionsPanel({
  collections,
  activeRequestId,
  onCreateCollection,
  onRenameCollection,
  onDeleteCollection,
  onLoadRequest,
  onDeleteRequest,
}: CollectionsPanelProps) {
  const [newName, setNewName] = useState("");
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({});

  function toggle(id: string) {
    setOpenIds((current) => ({ ...current, [id]: !current[id] }));
  }

  return (
    <Card className="h-fit bg-secondary/40">
      <CardHeader>
        <CardTitle>Collections</CardTitle>
        <CardDescription>บันทึกคำขอหลายอัน เก็บในเครื่องนี้เท่านั้น</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!newName.trim()) return;
            onCreateCollection(newName);
            setNewName("");
          }}
        >
          <Input
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            placeholder="ชื่อ collection ใหม่"
            aria-label="ชื่อ collection ใหม่"
          />
          <Button type="submit" variant="outline" disabled={!newName.trim()}>
            สร้าง
          </Button>
        </form>

        {collections.length === 0 ? (
          <p className="rounded-lg border border-dashed px-3 py-8 text-center text-sm text-muted-foreground">
            ยังไม่มี collection — สร้างแล้วกด Save ที่คำขอปัจจุบัน
          </p>
        ) : (
          <ul className="space-y-2">
            {collections.map((collection) => {
              const open = openIds[collection.id] ?? true;
              return (
                <li key={collection.id} className="rounded-lg bg-card ring-1 ring-foreground/10">
                  <div className="flex items-center gap-1 p-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="min-w-0 flex-1 justify-start"
                      onClick={() => toggle(collection.id)}
                    >
                      <span className="truncate">{collection.name}</span>
                      <span className="ml-auto text-xs text-muted-foreground">{collection.requests.length}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={() => {
                        const next = window.prompt("ชื่อ collection", collection.name);
                        if (next?.trim()) onRenameCollection(collection.id, next);
                      }}
                    >
                      แก้ชื่อ
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                      onClick={() => {
                        if (window.confirm(`ลบ “${collection.name}” ทั้งชุด?`)) {
                          onDeleteCollection(collection.id);
                        }
                      }}
                    >
                      ลบ
                    </Button>
                  </div>
                  {open ? (
                    <ul className="space-y-1 border-t border-border/70 bg-muted/40 p-2">
                      {collection.requests.length === 0 ? (
                        <li className="px-2 py-3 text-xs text-muted-foreground">ยังไม่มีคำขอในชุดนี้</li>
                      ) : (
                        collection.requests.map((request) => (
                          <li key={request.id} className="flex items-center gap-1">
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className={cn(
                                "min-w-0 flex-1 justify-start font-normal",
                                activeRequestId === request.id && "bg-primary/10 text-foreground ring-1 ring-primary/25",
                              )}
                              onClick={() => onLoadRequest(collection.id, request)}
                            >
                              <span
                                className={cn(
                                  "mr-2 shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold",
                                  methodClass(request.method),
                                )}
                              >
                                {request.method}
                              </span>
                              <span className="truncate">{request.name}</span>
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-xs"
                              className="text-rose-600 hover:bg-rose-50 hover:text-rose-800"
                              aria-label={`ลบ ${request.name}`}
                              onClick={() => {
                                if (window.confirm(`ลบ “${request.name}”?`)) {
                                  onDeleteRequest(collection.id, request.id);
                                }
                              }}
                            >
                              ×
                            </Button>
                          </li>
                        ))
                      )}
                    </ul>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
