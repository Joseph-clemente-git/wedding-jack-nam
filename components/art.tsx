import Image from "next/image";
import type { ComponentProps, CSSProperties } from "react";
import manifest from "@/public/watercolor/manifest.json";

const sizeOf = new Map(manifest.map((a) => [a.id, a]));

/** One painting from public/watercolor/, by its manifest id. It is decoration unless you give it `alt`. */
export function Art({ id, alt = "", sizes = "240px", eager, className = "", ...rest }: {
  id: string; eager?: boolean; alt?: string;
} & Omit<ComponentProps<typeof Image>, "src" | "alt" | "id">) {
  const art = sizeOf.get(id);
  if (!art) throw new Error(`No artwork named "${id}" in public/watercolor/manifest.json`);
  return <Image src={art.src} width={art.width} height={art.height} alt={alt} sizes={sizes} loading={eager ? "eager" : "lazy"} draggable={false} className={`h-auto select-none ${className}`} {...rest} />;
}

const corners = [
  // art, position, size, entrance direction, scroll speed
  ["corners/top-left", "left-0 top-0 -translate-x-[4%] -translate-y-[4%]", "w-[clamp(8.5rem,29vw,23rem)]", "-40px -30px", -40],
  ["corners/top-right", "right-0 top-0 translate-x-[4%] -translate-y-[5%]", "w-[clamp(8.5rem,28vw,22rem)]", "40px -30px", -60],
  ["corners/bottom-left", "bottom-0 left-0 -translate-x-[3%] translate-y-[3%]", "w-[clamp(7rem,23vw,17rem)]", "-40px 30px", 20],
  ["corners/bottom-right", "bottom-0 right-0 translate-x-[3%] translate-y-[3%]", "w-[clamp(8.5rem,29vw,20rem)]", "40px 30px", 30],
] as const;

/** Flowers in the four corners of a screen or section. */
export function Corners({ eager, only = [0, 1, 2, 3], parallax = true, className = "" }: { eager?: boolean; only?: number[]; parallax?: boolean; className?: string }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 ${className}`}>
      {only.map((i) => {
        const [id, place, width, from, speed] = corners[i];
        return (
          <div key={id} className={`absolute ${place} ${width}`} data-parallax={parallax ? speed : undefined}>
            <Art id={id} eager={eager} sizes="(max-width: 640px) 40vw, 23rem" className={`w-full ${eager ? "drift-in" : ""}`} style={{ "--from": from, animationDelay: `${0.25 + i * 0.12}s` } as CSSProperties} />
          </div>
        );
      })}
    </div>
  );
}

/** Painted butterfly for the pages without 3D. The length of its class list and its direction are a cheap seed for its rhythm, the same on server and browser. */
export function Butterfly({ className = "", flip }: { className?: string; flip?: boolean }) {
  return (
    <div aria-hidden className={`pointer-events-none absolute ${className}`}>
      <div className={flip ? "-scale-x-100" : ""}>
        <div className="butterfly" style={{ perspective: 300, "--n": (className.length + (flip ? 3 : 0)) % 7 } as CSSProperties}><Art id="botanicals/butterfly" sizes="72px" className="w-full" /></div>
      </div>
    </div>
  );
}

const paths = {
  envelope: <><rect x="2.5" y="5" width="19" height="14" rx="1.5" /><path d="m3 6 9 7 9-7M3 18.5l6.5-7M21 18.5l-6.5-7" /></>,
  arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
  back: <path d="M20 12H4m6-6-6 6 6 6" />,
  pin: <><path d="M12 21.5S5 14.6 5 9.4a7 7 0 0 1 14 0c0 5.2-7 12.1-7 12.1Z" /><circle cx="12" cy="9.4" r="2.6" /></>,
  close: <path d="m5 5 14 14M19 5 5 19" />,
  play: <path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none" />,
  next: <path d="M5.5 6v12l9-6zM16 6h2.5v12H16z" fill="currentColor" stroke="none" />,
  previous: <path d="M18.5 6v12l-9-6zM8 6H5.5v12H8z" fill="currentColor" stroke="none" />,
  pause: <path d="M7 5.5h3.5v13H7zM13.5 5.5H17v13h-3.5z" fill="currentColor" stroke="none" />,
};

export function Icon({ name, className = "size-6" }: { name: keyof typeof paths; className?: string }) {
  return <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" className={`shrink-0 ${className}`}>{paths[name]}</svg>;
}
