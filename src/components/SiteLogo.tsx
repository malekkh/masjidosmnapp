import Image from "next/image";
import logo from "../../public/logo-full.webp";

/** The mosque's emblem and calligraphic name as one logo. Its colours are made for a white background. */
export default function SiteLogo({ className, priority }: { className?: string; priority?: boolean }) {
  return <Image src={logo} alt="مسجد عثمان بن عفان رضي الله عنه" sizes="360px" priority={priority} className={className} />;
}
