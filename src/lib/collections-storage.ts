export type SavedRequest = {
  id: string;
  name: string;
  method: string;
  url: string;
  raw: string;
  updatedAt: number;
};

export type Collection = {
  id: string;
  name: string;
  requests: SavedRequest[];
};

const STORAGE_KEY = "payload-snap.collections";

function newId() {
  return crypto.randomUUID();
}

export function loadCollections(): Collection[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(isCollection);
  } catch {
    return [];
  }
}

export function saveCollections(collections: Collection[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(collections));
}

export function createCollection(name: string): Collection {
  return { id: newId(), name: name.trim() || "Untitled", requests: [] };
}

export function createRequest(input: Omit<SavedRequest, "id" | "updatedAt">): SavedRequest {
  return {
    id: newId(),
    ...input,
    name: input.name.trim() || "Untitled",
    updatedAt: Date.now(),
  };
}

function isCollection(value: unknown): value is Collection {
  if (!value || typeof value !== "object") return false;
  const item = value as Collection;
  return (
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    Array.isArray(item.requests)
  );
}
