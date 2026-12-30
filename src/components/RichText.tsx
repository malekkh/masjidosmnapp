/** Text with its **bold** words, its Quran verses, inside ﴿ ﴾, in the Quran font (set by the page, see lib/fonts.ts), and ﷺ and رضي الله عنه in red. */
export default function RichText({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*|﴿(?:[^﴿﴾]|﴿[^﴿﴾]*﴾)*﴾|ﷺ|رضي الله عن(?:هما|هم|هن|ها|ه))/).map((part, index) => {
    if (part.startsWith("**")) return <strong key={index} className="font-bold text-[var(--poster-green)]">{part.slice(2, -2)}</strong>;
    if (part.startsWith("﴿")) return <span key={index} className="font-quran text-2xl font-normal leading-[2.3] text-[var(--poster-verse)]">{part}</span>;
    if (part === "ﷺ") return <span key={index} className="text-[1.5em] leading-none text-[var(--poster-red)]">{part}</span>;
    if (part.startsWith("رضي الله عن")) return <span key={index} className="text-[var(--poster-red)]">{part}</span>;
    return part;
  });
}
