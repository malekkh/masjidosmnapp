import type { Metadata } from "next";
import { CircleDotDashed } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Tasbih from "@/components/tools/Tasbih";

export const metadata: Metadata = {
  title: "السبحة | مسجد عثمان بن عفان",
  description: "سبحة إلكترونية: اضغط للتسبيح مع عدّاد لكل ذكر.",
};

export default function TasbihPage() {
  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 pb-16 pt-12">
        <header className="mb-8 text-center">
          <CircleDotDashed className="mx-auto text-[var(--emerald)]" size={40} />
          <h1 className="mt-4 text-3xl font-black text-[var(--emerald-deep)] sm:text-4xl">السبحة</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">اختر الذكر ثم اضغط على الدائرة للتسبيح</p>
        </header>
        <Tasbih />
      </div>
      <SiteFooter />
    </main>
  );
}
