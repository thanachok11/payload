import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function methodClass(method: string) {
  switch (method) {
    case "GET":
      return "bg-emerald-100 text-emerald-800";
    case "POST":
      return "bg-amber-100 text-amber-800";
    case "PUT":
      return "bg-sky-100 text-sky-800";
    case "PATCH":
      return "bg-violet-100 text-violet-800";
    case "DELETE":
      return "bg-rose-100 text-rose-800";
    default:
      return "bg-slate-100 text-slate-700";
  }
}
