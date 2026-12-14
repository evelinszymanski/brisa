"use client";

import { useSyncExternalStore } from "react";

const KEY = "brisa:favoritos";
const EMPTY: readonly string[] = [];
let cache: readonly string[] | null = null;
const listeners = new Set<() => void>();

function read(): readonly string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(raw) ? raw.filter((x): x is string => typeof x === "string") : EMPTY;
  } catch {
    return EMPTY;
  }
}

function snapshot(): readonly string[] {
  return (cache ??= read());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

/** Favorites stored only on this device (localStorage); nothing is sent to the server. */
export function useFavorites() {
  const favorites = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const toggle = (slug: string) => {
    const next = favorites.includes(slug) ? favorites.filter((s) => s !== slug) : [...favorites, slug];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable (private mode): the button simply does not persist */
    }
    cache = next;
    listeners.forEach((l) => l());
  };
  return { favorites, toggle };
}
