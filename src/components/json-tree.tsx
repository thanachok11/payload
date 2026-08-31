"use client";

import { useMemo, useState, type MouseEvent } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { JsonValue } from "@/lib/parse-payload";

type MenuState = {
  x: number;
  y: number;
  value: JsonValue;
  isRoot: boolean;
} | null;

function preview(value: JsonValue): string {
  if (value === null) return "null";
  if (typeof value === "string") return `"${value}"`;
  if (typeof value !== "object") return String(value);
  if (Array.isArray(value)) return `Array(${value.length})`;
  return `{${Object.keys(value).join(", ")}}`;
}

function copyText(label: string, text: string) {
  void navigator.clipboard.writeText(text).then(
    () => toast.success(label),
    () => toast.error("คัดลอกไม่สำเร็จ"),
  );
}

function NodeRow({
  name,
  value,
  depth,
  isRoot,
  onMenu,
  filledKeys,
}: {
  name: string;
  value: JsonValue;
  depth: number;
  isRoot?: boolean;
  onMenu: (event: MouseEvent, value: JsonValue, isRoot: boolean) => void;
  filledKeys?: Set<string>;
}) {
  const isObject = value !== null && typeof value === "object";
  const [open, setOpen] = useState(depth < 2 || isRoot);

  return (
    <div>
      <button
        type="button"
        className={cn(
          "flex w-full items-start gap-2 rounded-md px-2 py-1 text-left font-mono text-[13px] leading-6 hover:bg-muted/70",
          isRoot && "bg-muted/40 ring-1 ring-border",
          filledKeys?.has(name) && "bg-amber-50 dark:bg-amber-950/40",
        )}
        style={{ paddingLeft: 8 + depth * 16 }}
        onClick={() => isObject && setOpen((v) => !v)}
        onContextMenu={(event) => {
          event.preventDefault();
          onMenu(event, value, Boolean(isRoot));
        }}
      >
        <span className="w-3 shrink-0 text-muted-foreground">
          {isObject ? (open ? "▾" : "▸") : ""}
        </span>
        <span className={cn("shrink-0", isRoot ? "font-semibold text-foreground" : "text-sky-700 dark:text-sky-300")}>
          {name}
        </span>
        <span className="text-muted-foreground">:</span>
        <span
          className={cn(
            "min-w-0 break-all",
            typeof value === "string" && "text-emerald-700 dark:text-emerald-300",
            typeof value === "number" && "text-amber-700 dark:text-amber-300",
            typeof value === "boolean" && "text-violet-700 dark:text-violet-300",
            value === null && "text-muted-foreground",
          )}
        >
          {isObject ? (open ? (Array.isArray(value) ? "[" : "{") : preview(value)) : preview(value)}
        </span>
      </button>
      {isObject && open ? (
        <div>
          {Array.isArray(value)
            ? value.map((item, index) => (
                <NodeRow
                  key={index}
                  name={String(index)}
                  value={item}
                  depth={depth + 1}
                  onMenu={onMenu}
                  filledKeys={filledKeys}
                />
              ))
            : Object.entries(value).map(([key, child]) => (
                <NodeRow
                  key={key}
                  name={key}
                  value={child}
                  depth={depth + 1}
                  onMenu={onMenu}
                  filledKeys={filledKeys}
                />
              ))}
          <div
            className="font-mono text-[13px] leading-6 text-muted-foreground"
            style={{ paddingLeft: 24 + depth * 16 }}
          >
            {Array.isArray(value) ? "]" : "}"}
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function JsonTree({ value, filledKeys }: { value: JsonValue; filledKeys?: Set<string> }) {
  const [menu, setMenu] = useState<MenuState>(null);
  const pretty = useMemo(() => JSON.stringify(value, null, 2), [value]);

  return (
    <div
      className="relative min-h-48 rounded-lg border bg-card p-2"
      onClick={() => setMenu(null)}
    >
      <NodeRow
        name="{…}"
        value={value}
        depth={0}
        isRoot
        filledKeys={filledKeys}
        onMenu={(event, nodeValue, isRoot) => {
          setMenu({ x: event.clientX, y: event.clientY, value: nodeValue, isRoot });
        }}
      />
      {menu ? (
        <div
          className="fixed z-50 min-w-52 overflow-hidden rounded-lg border bg-popover p-1 text-sm shadow-lg"
          style={{ left: menu.x, top: menu.y }}
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            className="flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left hover:bg-muted"
            onClick={() => {
              copyText("คัดลอก object แล้ว", JSON.stringify(menu.value, null, 2));
              setMenu(null);
            }}
          >
            Copy object
            {menu.isRoot ? <span className="text-xs text-muted-foreground">root</span> : null}
          </button>
          <button
            type="button"
            className="flex w-full rounded-md px-2 py-1.5 text-left hover:bg-muted"
            onClick={() => {
              copyText("คัดลอก value แล้ว", JSON.stringify(menu.value));
              setMenu(null);
            }}
          >
            Copy value
          </button>
          {menu.isRoot ? (
            <button
              type="button"
              className="flex w-full rounded-md px-2 py-1.5 text-left hover:bg-muted"
              onClick={() => {
                copyText("คัดลอกทั้งก้อนแล้ว", pretty);
                setMenu(null);
              }}
            >
              Copy request value
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
