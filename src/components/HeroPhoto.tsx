import Image from "next/image";
import masjid from "../../public/masjid.jpg";

/** The mosque's photo in a pointed arch with a gold edge, echoing the arch in the emblem. */
export default function HeroPhoto() {
  return (
    <div className="relative order-first mx-auto w-full max-w-[25rem] lg:order-none lg:max-w-[31rem]">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <clipPath id="hero-arch" clipPathUnits="objectBoundingBox">
          <path d="M0 .97V.21C0 .1 .29 .085 .5 0C.71 .085 1 .1 1 .21V.97Q1 1 .97 1H.03Q0 1 0 .97Z" />
        </clipPath>
      </svg>
      <div className="drop-shadow-[0_22px_30px_rgba(10,59,51,0.28)]">
        <div className="bg-[var(--amber)] p-[3px] [clip-path:url(#hero-arch)]">
          <div className="bg-white p-2 [clip-path:url(#hero-arch)] sm:p-2.5">
            <Image
              src={masjid}
              alt="مبنى مسجد عثمان بن عفان ومئذنته في برقايل"
              preload
              sizes="(min-width: 1024px) 496px, (min-width: 440px) 400px, 92vw"
              className="block h-auto w-full [clip-path:url(#hero-arch)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
