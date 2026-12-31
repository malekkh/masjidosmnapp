import Image from "next/image";
import { Sparkles } from "lucide-react";
import SearchBar from "@/components/SearchBar";
import type { MediaSection } from "@/lib/types";
import name from "../../public/logo-name-light.webp";
import masjid from "../../public/masjid.jpg";

/** Homepage banner: the mosque's photo faded into the background, with the name and the site search on top. */
export default function Hero({ sections }: { sections: MediaSection[] }) {
  return (
    <section className="relative isolate flex min-h-[36rem] items-end overflow-hidden bg-[var(--emerald-deep)] text-white lg:min-h-[40rem] 2xl:min-h-[46rem] lg:items-center">
      {/* The photo is nearly square: on wide screens a blurred copy fills the width behind the sharp one. */}
      <Image src={masjid} alt="" fill sizes="20vw" className="-z-30 hidden scale-110 object-cover blur-2xl lg:block" />
      <div className="absolute inset-0 -z-20 lg:right-auto lg:w-[62%] lg:[mask-image:linear-gradient(to_right,#000_65%,transparent)]">
        <Image
          src={masjid}
          alt="مبنى مسجد عثمان بن عفان ومئذنته في برقايل"
          fill
          preload
          sizes="(min-width: 1024px) 62vw, 150vw"
          className="object-cover object-[70%_28%] lg:object-[50%_25%] 2xl:object-[50%_20%]"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#06271f] via-[#06271f]/70 to-[#06271f]/20 lg:bg-gradient-to-l lg:from-[#06271f]/95 lg:via-[#06271f]/75 lg:to-[#06271f]/25" />

      <div className="mx-auto w-full max-w-7xl px-5 pb-10 pt-48 lg:px-10 lg:py-16">
        <div className="mx-auto max-w-xl text-center lg:mx-0 lg:w-1/2 lg:max-w-none">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/25 px-4 py-2 text-xs font-medium text-white backdrop-blur-sm sm:text-sm">
            <Sparkles size={15} className="text-[var(--amber)]" />
            السلام عليكم ورحمة الله وبركاته
          </p>
          <p className="mt-5 text-lg font-medium drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] sm:text-xl">أهلاً وسهلاً بكم في</p>
          <h1 className="mt-2">
            <span className="mb-3 flex items-center justify-center gap-4 text-2xl font-bold text-[var(--amber)] drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] sm:text-3xl">
              <span className="h-px w-12 bg-gradient-to-r from-[var(--amber)] to-transparent sm:w-20" aria-hidden="true" />
              منصة
              <span className="h-px w-12 bg-gradient-to-l from-[var(--amber)] to-transparent sm:w-20" aria-hidden="true" />
            </span>
            <Image
              src={name}
              alt="مسجد عثمان بن عفان رضي الله عنه"
              preload
              sizes="(min-width: 1024px) 600px, 92vw"
              className="mx-auto h-auto w-full max-w-[36rem] drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
            />
          </h1>
          <p className="mt-4 text-base font-medium text-[var(--amber)] drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] sm:text-lg">برقايل - عكار - شمال لبنان</p>
          <p className="mx-auto mt-4 max-w-lg text-base leading-8 text-white/90 md:text-lg">
            بوابتك إلى العلم الشرعي والعبادة وأخبار المسجد
          </p>
          <div className="mt-8">
            <SearchBar sections={sections} glass />
          </div>
        </div>
      </div>
    </section>
  );
}
