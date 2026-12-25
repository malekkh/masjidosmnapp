import Image from "next/image";
import logo from "../../public/logo-full.webp";

type Props = { className?: string; preload?: boolean; sizes?: string };

/** The mosque's emblem and calligraphic name as one logo. Its colours are made for a light background. */
export default function SiteLogo({ className, preload, sizes = "360px" }: Props) {
  return <Image src={logo} alt="مسجد عثمان بن عفان رضي الله عنه" sizes={sizes} preload={preload} className={className} />;
}
