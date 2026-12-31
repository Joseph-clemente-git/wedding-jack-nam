import { Butterfly, Corners } from "@/components/art";
import { Gallery } from "@/components/Gallery";
import { Motion } from "@/components/Motion";
import { BackLink } from "@/components/ui";
import { couple, photos } from "@/content";

export const metadata = { title: `Pre-Nup Photos — ${couple.groom} & ${couple.bride}` };

export default function GalleryPage() {
  return (
    <section className="relative min-h-svh overflow-hidden px-5 pb-28 pt-36 sm:px-10 sm:pt-10">
      <Corners eager />
      <div className="relative">
        <Butterfly className="left-[18%] top-2 w-10 max-sm:-top-10 sm:w-14" flip />
        <Butterfly className="right-[4%] top-[40%] hidden w-14 lg:block" />
        <h1 className="script mb-10 text-center text-[clamp(3.4rem,10vw,7rem)]">Pre-Nup Photos</h1>
        <Gallery shots={photos.gallery} />
        <div className="mt-16 text-center"><BackLink /></div>
      </div>
      <Motion />
    </section>
  );
}
