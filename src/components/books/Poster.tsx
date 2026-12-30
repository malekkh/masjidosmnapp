import type { ReactNode } from "react";

type Props = { number: number; title: string; children: ReactNode };

/** The mosque's printed-card design: ornamented frame and the title on a plate. Styles: .poster in globals.css. */
export default function Poster({ number, title, children }: Props) {
  return (
    <article className="poster relative px-5 py-7 sm:px-10">
      <span aria-hidden className="poster-beads right-[7px]" />
      <span aria-hidden className="poster-beads left-[7px]" />
      {["-right-2 -top-2", "-left-2 -top-2", "-bottom-2 -right-2", "-bottom-2 -left-2"].map((corner) => (
        <Rosette key={corner} className={corner} />
      ))}

      <div className="poster-panel px-4 pb-7 pt-5 sm:px-8 sm:pb-9">
        <div className="poster-plate mx-auto w-fit min-w-[60%] max-w-full px-6 py-3 text-center">
          <h1 className="text-xl font-bold leading-[1.8] text-[var(--poster-red)] sm:text-2xl sm:leading-[1.8]">
            <span className="text-[var(--poster-ink)]">{number.toLocaleString("ar-LB")} -</span> {title}
          </h1>
        </div>
        <div className="mt-7">{children}</div>
      </div>
    </article>
  );
}

function Rosette({ className }: { className: string }) {
  return (
    <svg aria-hidden viewBox="0 0 32 32" className={`absolute h-8 w-8 ${className}`}>
      <circle cx="16" cy="16" r="14.5" fill="var(--poster-paper)" stroke="var(--poster-green)" strokeWidth="2.5" />
      <circle cx="16" cy="16" r="10" fill="none" stroke="var(--poster-gold)" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="6" fill="var(--poster-green)" />
      <circle cx="16" cy="16" r="2" fill="var(--poster-gold)" />
    </svg>
  );
}
