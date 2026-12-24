import { BookOpenText, Mic, PlayCircle, Presentation, type LucideIcon } from "lucide-react";

// media_sections.icon stores a lucide icon name. Only names listed here render; anything else
// falls back to PlayCircle. Add an entry when a new section uses a new icon.
const ICONS: Record<string, LucideIcon> = { BookOpenText, Mic, PlayCircle, Presentation };

export function mediaIcon(name: string): LucideIcon {
  return ICONS[name] ?? PlayCircle;
}
