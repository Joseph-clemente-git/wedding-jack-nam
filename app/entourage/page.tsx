import type { ReactNode } from "react";
import { Art, Butterfly, Corners } from "@/components/art";
import { Motion } from "@/components/Motion";
import { BackLink, Divider, Heading, Photo, Section } from "@/components/ui";
import { couple, entourage as e, photos } from "@/content";

export const metadata = { title: `The Entourage — ${couple.groom} & ${couple.bride}` };

/** Names wrap between words, and break only when one word is wider than its column. */
const nameText = "text-pretty text-lg leading-snug wrap-anywhere sm:text-xl";

function Names({ title, names, numbered }: { title: string; names: string[]; numbered?: boolean }) {
  const List = numbered ? "ol" : "ul";
  return (
    <div className="flex min-w-0 flex-col items-center">
      <h3 className="rounded-3xl bg-olive px-4 py-1.5 text-center text-lg leading-tight text-ivory sm:px-8 sm:text-2xl">{title}</h3>
      <List className={`mt-3 max-w-full space-y-1 ${numbered ? "list-decimal pl-7 marker:text-olive" : "text-center"}`}>
        {names.map((n) => <li key={n} className={nameText}>{n}</li>)}
      </List>
    </div>
  );
}

function Role({ icon, title, note, children }: { icon: string; title: string; note?: string; children: ReactNode }) {
  return (
    <div data-reveal className="flex min-w-0 flex-col items-center px-2 text-center sm:px-5">
      <Art id={icon} sizes="7rem" className="h-20! w-auto max-w-full object-contain sm:h-24!" />
      <h3 className="mt-2 text-xl font-semibold italic text-olive sm:text-2xl">{title}</h3>
      {note && <p className="text-base italic leading-tight text-olive">{note}</p>}
      <div className="mt-1.5 max-w-full">{children}</div>
    </div>
  );
}

const Name = ({ children }: { children: ReactNode }) => <p className={nameText}>{children}</p>;

export default function Entourage() {
  return (
    <>
      <section className="relative overflow-hidden px-5 pb-24 pt-10 sm:px-10">
        <Corners eager only={[0, 1]} />
        <div className="relative mx-auto max-w-5xl">
          <header className="relative">
            <h1 className="script pt-20 text-center text-[clamp(3.6rem,15vw,5rem)] sm:absolute sm:left-[5%] sm:top-1/2 sm:z-10 sm:-translate-y-1/2 sm:pt-0 sm:text-[clamp(4rem,8vw,6rem)] sm:text-white! sm:[text-shadow:0_2px_16px_rgb(30_32_8/0.85)]">The Entourage</h1>
            <div className="relative mt-3 h-40 overflow-hidden rounded-[2.5rem] rounded-tl-none rounded-br-none sm:mt-0 sm:h-60">
              <Photo src={photos.entourage} eager sizes="(max-width: 1100px) 92vw, 64rem" focus="100% 24%" />
              <div className="absolute inset-0 hidden bg-[linear-gradient(90deg,rgb(35_38_12/0.6),rgb(35_38_12/0.3)_50%,transparent_70%)] sm:block" />
            </div>
          </header>
          <div className="relative mt-8 text-center">
            <Butterfly className="left-0 top-4 w-11 sm:w-16" flip />
            <Butterfly className="right-0 top-2 w-12 sm:w-20" />
            <div data-reveal>
              <p className="script names text-[clamp(3rem,10.8vw,7.5rem)]">{couple.groom} &amp; {couple.bride}</p>
              <p className="caps text-lg font-semibold text-olive sm:text-xl">Nuptials</p>
            </div>
          </div>
          <div data-reveal className="mt-8 grid grid-cols-2 gap-5 sm:gap-12">
            <Names title="Parents of the Groom" names={e.parentsOfGroom} />
            <Names title="Parents of the Bride" names={e.parentsOfBride} />
          </div>
          <Divider className="mt-10" />
          <Heading className="mt-6" note="To stand as witnesses to our union">Principal Sponsors</Heading>
          <div data-reveal className="mt-6 grid grid-cols-2 gap-4 sm:gap-12">
            <Names title="Ninongs" names={e.principalSponsors.ninongs} numbered />
            <Names title="Ninangs" names={e.principalSponsors.ninangs} numbered />
          </div>
        </div>
      </section>

      <Section corners={[0, 1, 2, 3]}>
        <Heading>Wedding Party Roster</Heading>
        <Divider className="mt-4 max-w-2xl!" />
        <div className="mt-8 grid grid-cols-2 items-center justify-items-center gap-6 lg:grid-cols-[14rem_1fr_14rem]">
          <Round src={photos.party[0]} focus="50% 25%" />
          <Round src={photos.party[1]} focus="50% 22%" flip className="lg:order-3" />
          <div className="col-span-2 w-full lg:order-2 lg:col-span-1">
            <div data-reveal>
              <h2 className="script text-center text-[clamp(1.7rem,8.4vw,4rem)] lg:text-[3.4rem]">Best Man &amp; Maid of Honor</h2>
              <p className="text-center italic text-olive">To stand with us as we celebrate our commitment</p>
            </div>
            <div data-reveal className="mt-4 grid grid-cols-2 divide-x divide-olive/50 text-center">
              <div className="min-w-0 px-3"><p className="italic text-olive">Best Man</p><Name>{e.bestMan}</Name></div>
              <div className="min-w-0 px-3"><p className="italic text-olive">Maid of Honor</p><Name>{e.maidOfHonor}</Name></div>
            </div>
          </div>
        </div>

        <Divider className="mt-12" />
        <div data-reveal>
          <h2 className="script mt-4 text-center text-[clamp(2.5rem,6vw,4rem)]">Secondary Sponsors</h2>
          <p className="mb-5 text-center italic text-olive">To guide us on our way</p>
        </div>
        <div className="mx-auto grid max-w-4xl gap-8 divide-olive/40 sm:grid-cols-3 sm:gap-0 sm:divide-x">
          {e.secondarySponsors.map((s) => (
            <Role key={s.role} icon={s.icon} title={s.role} note={s.note}>{s.names.map((n) => <Name key={n}>{n}</Name>)}</Role>
          ))}
        </div>

        <Divider className="mt-12" />
        <div data-reveal className="mx-auto mt-4 grid max-w-3xl grid-cols-2 divide-x divide-olive/40 text-center">
          {([["Groomsmen", e.groomsmen], ["Bridesmaids", e.bridesmaids]] as const).map(([title, names]) => (
            <div key={title} className="min-w-0 px-2">
              <h2 className="script text-[clamp(2.1rem,6vw,4rem)]">{title}</h2>
              {names.map((n) => <Name key={n}>{n}</Name>)}
            </div>
          ))}
        </div>

        <Divider className="mt-12" />
        <div data-reveal>
          <h2 className="script mt-4 text-center text-[clamp(2.5rem,6vw,4rem)]">Bearers</h2>
          <p className="mb-5 text-center italic text-olive">To carry our symbol of love, treasure, and faith</p>
        </div>
        <div className="mx-auto grid max-w-4xl gap-8 divide-olive/40 sm:grid-cols-3 sm:gap-0 sm:divide-x">
          {e.bearers.map((b) => <Role key={b.role} icon={b.icon} title={b.role}><Name>{b.name}</Name></Role>)}
        </div>

        <Divider className="mt-12" />
        <div data-reveal>
          <h2 className="script mt-4 text-center text-[clamp(2.5rem,6vw,4rem)]">Flower Girls</h2>
          <p className="mb-3 text-center italic text-olive">To shower our path with blessings</p>
          <div className="text-center">{e.flowerGirls.map((n) => <Name key={n}>{n}</Name>)}</div>
        </div>
        <div className="mb-24 mt-12 text-center sm:mb-0"><BackLink /></div>
      </Section>
      <Motion />
    </>
  );
}

function Round({ src, focus, flip, className = "" }: { src: string; focus: string; flip?: boolean; className?: string }) {
  return (
    <div data-reveal className={`relative aspect-square w-full max-w-56 ${className}`}>
      <div className="absolute inset-0 overflow-hidden rounded-full"><Photo src={src} sizes="14rem" focus={focus} /></div>
      <Art id="botanicals/sweet-pea" sizes="7rem" className={`absolute -bottom-[10%] w-[52%] ${flip ? "-right-[10%] -scale-x-100" : "-left-[10%]"}`} />
      <Art id="botanicals/forget-me-not" sizes="5rem" className={`absolute -bottom-[12%] w-[36%] ${flip ? "right-[30%]" : "left-[30%]"}`} />
    </div>
  );
}
