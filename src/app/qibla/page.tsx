import type { Metadata } from "next";
import { Compass } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import QiblaFinder from "@/components/tools/QiblaFinder";

export const metadata: Metadata = {
  title: "اتجاه القبلة | مسجد عثمان بن عفان",
  description: "اعرف اتجاه القبلة من موقعك مع بوصلة على الهاتف.",
};

export default function QiblaPage() {
  return (
    <main className="min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-3xl px-5 pb-16 pt-12">
        <header className="mb-8 text-center">
          <Compass className="mx-auto text-[var(--emerald)]" size={40} />
          <h1 className="mt-4 text-3xl font-black text-[var(--emerald-deep)] sm:text-4xl">اتجاه القبلة</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">اتجاه الكعبة المشرّفة من موقعك</p>
        </header>
        <QiblaFinder />
      </div>
      <SiteFooter />
    </main>
  );
}
