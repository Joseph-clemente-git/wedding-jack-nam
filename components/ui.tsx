import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Art, Corners, Icon } from "./art";

export const pill = "inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-olive px-8 py-2.5 text-lg text-ivory shadow-paper transition hover:-translate-y-0.5 hover:bg-olive-deep active:translate-y-0";

/** One screen of the design. Its top flowers reach up across the join with the section above, so a join has one bouquet a side and no cut. Only the last section of a page takes the bottom corners too. */
export function Section({ id, corners = [0, 1], className = "", children }: { id?: string; corners?: number[]; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={`relative px-5 py-24 sm:px-10 lg:min-h-[min(100svh,64rem)] lg:py-20 ${className}`}>
      <Corners only={corners} className="-top-12 sm:*:max-w-[21vw]" />
      <div className="relative mx-auto max-w-6xl">{children}</div>
    </section>
  );
}

/** "WEDDING / Timeline" style heading. */
export function Heading({ as: Tag = "h2", caps, children, note, className = "" }: { as?: "h1" | "h2"; caps?: string; children: ReactNode; note?: string; className?: string }) {
  return (
    <header data-reveal className={`text-center ${className}`}>
      <Tag>
        {caps && <span className="caps block text-lg text-olive sm:text-2xl">{caps}</span>}
        <span className="script block text-[clamp(2.1rem,10.8vw,6.5rem)] sm:text-[min(7.2vw,6.5rem)]">{children}</span>
      </Tag>
      {note && <p className="mt-2 text-lg italic text-olive sm:mt-4 sm:text-xl">{note}</p>}
    </header>
  );
}

/** Thin olive rule with a flower garland in the middle. */
export function Divider({ className = "" }: { className?: string }) {
  return (
    <div aria-hidden data-reveal className={`mx-auto flex max-w-4xl items-center gap-4 ${className}`}>
      <span className="h-px flex-1 bg-sage" />
      <Art id="florals/divider" sizes="220px" className="w-36 sm:w-52" />
      <span className="h-px flex-1 bg-sage" />
    </div>
  );
}

/** A photo that fills its parent. An imported photo shows a blurred preview while it loads. */
export function Photo({ src, alt = "", sizes, focus = "50% 40%", eager, className = "" }: { src: string | StaticImageData; alt?: string; sizes: string; focus?: string; eager?: boolean; className?: string }) {
  return <Image src={src} placeholder={typeof src === "string" ? "empty" : "blur"} alt={alt} fill sizes={sizes} loading={eager ? "eager" : "lazy"} className={`object-cover ${className}`} style={{ objectPosition: focus }} />;
}

export function BackLink({ className = "" }: { className?: string }) {
  return <Link href="/invite" className={`${pill} ${className}`}><Icon name="back" />Back to invitation</Link>;
}
