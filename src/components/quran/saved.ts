import { useSyncExternalStore } from "react";

/** The last ayah read, as "surah:ayah". */
export const LAST_READ = "quran-last-read";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener("quran-storage", onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener("quran-storage", onChange);
  };
}

function readSaved(key: string) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null; // storage is blocked
  }
}

/** A value kept on this device; null on the server and until something is saved. */
export function useSaved(key: string) {
  return useSyncExternalStore(subscribe, () => readSaved(key), () => null);
}

export function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    return;
  }
  window.dispatchEvent(new Event("quran-storage"));
}
