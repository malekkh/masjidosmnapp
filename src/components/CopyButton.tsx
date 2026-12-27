"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** Copies the given text to the clipboard and confirms for a moment. */
export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked (e.g. not HTTPS): nothing useful to do.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold text-[var(--muted)] transition-colors hover:bg-[var(--tint)] hover:text-[var(--emerald)]"
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? "تم النسخ" : "نسخ"}
    </button>
  );
}
