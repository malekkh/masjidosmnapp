import {
  Baby,
  BookOpen,
  BookOpenText,
  Feather,
  GraduationCap,
  Heart,
  Landmark,
  Library,
  Mic,
  MoonStar,
  PlayCircle,
  Presentation,
  Scale,
  ScrollText,
  Users,
  type LucideIcon,
} from "lucide-react";

// media_sections.icon stores a lucide icon name. Only names listed here render; anything else
// falls back to PlayCircle. These are also the choices in the dashboard's section form.
const ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  BookOpen: { icon: BookOpen, label: "كتاب مفتوح" },
  BookOpenText: { icon: BookOpenText, label: "كتاب بنص" },
  Library: { icon: Library, label: "مكتبة" },
  ScrollText: { icon: ScrollText, label: "مخطوطة" },
  Feather: { icon: Feather, label: "ريشة" },
  Scale: { icon: Scale, label: "ميزان" },
  GraduationCap: { icon: GraduationCap, label: "تعليم" },
  Presentation: { icon: Presentation, label: "محاضرة" },
  Mic: { icon: Mic, label: "ميكروفون" },
  PlayCircle: { icon: PlayCircle, label: "تشغيل" },
  MoonStar: { icon: MoonStar, label: "هلال" },
  Landmark: { icon: Landmark, label: "مبنى" },
  Heart: { icon: Heart, label: "قلب" },
  Users: { icon: Users, label: "مجموعة" },
  Baby: { icon: Baby, label: "أطفال" },
};

export const MEDIA_ICONS = Object.entries(ICONS).map(([name, value]) => ({ name, ...value }));

export function isMediaIcon(name: string) {
  return Object.hasOwn(ICONS, name);
}

export function mediaIcon(name: string): LucideIcon {
  return isMediaIcon(name) ? ICONS[name].icon : PlayCircle;
}
