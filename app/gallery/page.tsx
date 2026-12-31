import type { StaticImageData } from "next/image";
import { Butterfly, Corners } from "@/components/art";
import { Gallery } from "@/components/Gallery";
import { Motion } from "@/components/Motion";
import { BackLink } from "@/components/ui";
import { couple, photos } from "@/content";

export const metadata = { title: `Pre-Nup Photos — ${couple.groom} & ${couple.bride}` };

export default async function GalleryPage() {
  // Next makes the blurred preview of a photo only when the photo is imported.
  const shots = await Promise.all(photos.gallery.map(async (shot) => ({ ...shot, src: (await import(`@/public/photos/${shot.src.replace("/photos/", "")}`)).default as StaticImageData })));
  return (
    <section className="relative min-h-svh overflow-hidden px-5 pb-28 pt-36 sm:px-10 sm:pt-28 lg:pt-14">
      <Corners eager />
      <div className="relative">
        <Butterfly className="left-[18%] top-2 w-10 max-sm:-top-10 sm:w-14 sm:max-lg:-top-16 sm:max-lg:left-[30%]" flip />
        <Butterfly className="right-[4%] top-[40%] hidden w-14 lg:block" />
        <h1 className="script mb-12 text-center text-[min(14vw,3.6rem)] sm:mb-16 sm:text-[clamp(4rem,8vw,6.5rem)] lg:mb-20">Pre-Nup Photos</h1>
        <Gallery shots={shots} />
        <div className="mt-20 text-center"><BackLink /></div>
      </div>
      <Motion />
    </section>
  );
}
