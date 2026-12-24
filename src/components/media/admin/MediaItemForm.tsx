"use client";

import { useActionState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronDown, ExternalLink, Trash2 } from "lucide-react";
import { deleteMedia, updateMedia, type MediaActionState } from "@/app/dashboard/(admin)/media/actions";
import SubmitButton from "@/components/SubmitButton";
import { useActionForm } from "@/components/useActionForm";
import MediaFields from "@/components/media/admin/MediaFields";
import type { MediaItem, MediaSection } from "@/lib/types";
import { youtubeThumbnailUrl } from "@/lib/youtube";

const initialState: MediaActionState = {};

export default function MediaItemForm({ item, sections }: { item: MediaItem; sections: MediaSection[] }) {
  const { state: updateState, pending: updatePending, formProps: updateFormProps } = useActionForm(updateMedia, initialState);
  const [deleteState, deleteFormAction] = useActionState(deleteMedia, initialState);
  const section = sections.find((s) => s.id === item.section_id);

  return (
    <details className="group rounded-2xl bg-white">
      <summary className="flex cursor-pointer list-none items-center gap-4 p-4 [&::-webkit-details-marker]:hidden">
        <span className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg bg-[var(--tint)]">
          <Image src={youtubeThumbnailUrl(item.youtube_id)} alt="" fill sizes="112px" className="object-cover" />
        </span>
        <span className="min-w-0 flex-1">
          <span className={`text-xs font-bold ${item.published ? "text-[var(--emerald)]" : "text-[var(--muted)]"}`}>
            {item.published ? "منشور" : "مسودة"} · {section?.name}
          </span>
          <strong className="mt-1 block truncate text-base text-[var(--emerald-deep)]">{item.title}</strong>
          {item.speaker && <span className="block truncate text-xs text-[var(--muted)]">{item.speaker}</span>}
        </span>
        <ChevronDown size={18} className="shrink-0 text-[var(--muted)] transition-transform group-open:rotate-180" />
      </summary>

      <div className="border-t border-[var(--line)] p-6">
        <div className="mb-5 flex items-center justify-between gap-4">
          {item.published && section ? (
            <Link
              href={`/media/${section.slug}/${item.id}`}
              target="_blank"
              className="flex items-center gap-1.5 text-sm font-bold text-[var(--emerald)] hover:underline"
            >
              <ExternalLink size={15} /> عرض في الموقع
            </Link>
          ) : (
            <span />
          )}
          <form
            action={deleteFormAction}
            onSubmit={(event) => {
              if (!confirm(`حذف "${item.title}"؟`)) event.preventDefault();
            }}
          >
            <input type="hidden" name="id" value={item.id} />
            <SubmitButton pendingText="..." className="flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-bold text-red-600 hover:bg-red-50">
              <Trash2 size={16} /> حذف
            </SubmitButton>
          </form>
        </div>
        {deleteState.error && <p className="mb-4 text-sm font-bold text-red-600">{deleteState.error}</p>}

        <form {...updateFormProps}>
          <input type="hidden" name="id" value={item.id} />
          <MediaFields sections={sections} item={item} />
          {updateState.error && <p className="mt-4 text-sm font-bold text-red-600">{updateState.error}</p>}
          {updateState.success && <p className="mt-4 text-sm font-bold text-[var(--emerald)]">تم تحديث المادة بنجاح.</p>}
          <SubmitButton
            pending={updatePending}
            pendingText="جارٍ التحديث..."
            className="mt-5 rounded-xl border border-[var(--emerald)] px-5 py-3 text-sm font-bold text-[var(--emerald)] disabled:opacity-60"
          >
            تحديث المادة
          </SubmitButton>
        </form>
      </div>
    </details>
  );
}
