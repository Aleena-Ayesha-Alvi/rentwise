import type { Inputs } from "./finance";

export interface Saved { id: string; name: string; inputs: Inputs }
const KEY = "rentwise.saved.v1";

// Browser storage can be unavailable (private mode, sandboxed frames): fail soft.
export function loadSaved(): Saved[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Saved[]) : [];
  } catch {
    return [];
  }
}
export function storeSaved(list: Saved[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}
