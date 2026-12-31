import { getTafsirVersion } from "@/lib/quran";

const link = "font-bold text-[var(--emerald)] underline underline-offset-4";

/** The credits that Tanzil and QuranEnc require of a site that uses their texts. Shown on /about. */
export default function QuranSources() {
  return (
    <aside className="mt-8 text-center text-xs leading-7 text-[var(--muted)]">
      <p>
        نص القرآن الكريم من{" "}
        <a href="https://tanzil.net" target="_blank" rel="noopener noreferrer" className={link}>
          مشروع تنزيل (Tanzil.net)
        </a>{" "}
        دون أي تعديل.
      </p>
      <p>
        التفسير الميسر (مجمع الملك فهد لطباعة المصحف الشريف)، الإصدار <bdi>{getTafsirVersion()}</bdi>، من{" "}
        <a href="https://quranenc.com/ar/browse/arabic_moyassar" target="_blank" rel="noopener noreferrer" className={link}>
          موسوعة القرآن الكريم (QuranEnc.com)
        </a>
        .
      </p>
    </aside>
  );
}
