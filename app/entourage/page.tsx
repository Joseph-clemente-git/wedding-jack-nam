import type { ReactNode } from "react";
import { Art, Butterfly, Corners } from "@/components/art";
import { Motion } from "@/components/Motion";
import { BackLink, Divider, Heading, Photo, Section } from "@/components/ui";
import { couple, entourage as e, photos } from "@/content";

export const metadata = { title: `The Entourage — ${couple.groom} & ${couple.bride}` };

/** Names wrap between words, and break only when one word is wider than its column. */
const nameText = "text-balance text-xl font-semibold leading-tight wrap-anywhere sm:text-[1.375rem]";
const noteText = "text-balance text-lg italic leading-snug text-olive sm:text-xl";
const roleText = "text-xl italic leading-tight text-olive sm:text-2xl";

/** Title of one group in the roster. */
function GroupTitle({ note, children }: { note: string; children: ReactNode }) {
  return (
    <header className="text-center">
      <h2 className="script text-balance text-[clamp(2.25rem,6vw,3.6rem)]">{children}</h2>
      <p className={`mt-3 ${noteText}`}>{note}</p>
    </header>
  );
}

function Names({ title, names, numbered }: { title: string; names: string[]; numbered?: boolean }) {
  const List = numbered ? "ol" : "ul";
  return (
    <div className="flex min-w-0 flex-col items-center">
      <h3 className="rounded-3xl bg-olive px-4 py-1.5 text-balance text-center text-lg leading-tight text-ivory sm:px-8 sm:text-2xl">{title}</h3>
      <List className={`mt-5 max-w-full space-y-2.5 ${numbered ? "list-decimal pl-7 marker:font-medium marker:text-olive" : "text-center"}`}>
        {names.map((n) => <li key={n} className={nameText}>{n}</li>)}
      </List>
    </div>
  );
}

function Role({ icon, title, note, children }: { icon: string; title: string; note?: string; children: ReactNode }) {
  return (
    <div data-reveal className="flex min-w-0 flex-col items-center px-2 text-center sm:px-5">
      <Art id={icon} sizes="7rem" className="h-20! w-auto max-w-full object-contain sm:h-24!" />
      <h3 className={`mt-4 ${roleText}`}>{title}</h3>
      {note && <p className="mt-1 text-lg italic leading-tight text-olive">{note}</p>}
      <div className="mt-3 max-w-full space-y-2">{children}</div>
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
            <h1 className="script pt-20 text-center text-[clamp(3.6rem,15vw,5rem)] sm:absolute sm:left-[5%] sm:top-1/2 sm:z-10 sm:-translate-y-1/2 sm:pt-0 sm:text-[clamp(4rem,7vw,5.25rem)] sm:text-white! sm:[text-shadow:0_2px_16px_rgb(30_32_8/0.85)]">The Entourage</h1>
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
              <p className="caps mt-2 text-lg font-semibold text-olive sm:text-xl">Nuptials</p>
            </div>
          </div>
          <div data-reveal className="mx-auto mt-12 grid max-w-3xl grid-cols-2 gap-5 sm:gap-12">
            <Names title="Parents of the Groom" names={e.parentsOfGroom} />
            <Names title="Parents of the Bride" names={e.parentsOfBride} />
          </div>
          <Divider className="mt-16 sm:mt-20" />
          <Heading className="mt-8" note="To stand as witnesses to our union">Principal Sponsors</Heading>
          <div data-reveal className="mx-auto mt-10 grid max-w-3xl grid-cols-2 gap-4 sm:gap-12">
            <Names title="Ninongs" names={e.principalSponsors.ninongs} numbered />
            <Names title="Ninangs" names={e.principalSponsors.ninangs} numbered />
          </div>
        </div>
      </section>

      <Section corners={[0, 1, 2, 3]}>
        <Heading>Wedding Party Roster</Heading>
        <Divider className="mt-4 max-w-2xl!" />
        <div className="mt-12 grid grid-cols-2 items-center justify-items-center gap-x-6 gap-y-14 lg:grid-cols-[14rem_1fr_14rem]">
          <Round src={photos.party[0]} focus="50% 25%" />
          <Round src={photos.party[1]} focus="50% 22%" flip className="lg:order-3" />
          <div className="col-span-2 w-full lg:order-2 lg:col-span-1">
            <div data-reveal>
              <GroupTitle note="To stand with us as we celebrate our commitment">Best Man &amp; Maid of Honor</GroupTitle>
            </div>
            <div data-reveal className="mt-8 grid grid-cols-2 divide-x divide-olive/40 text-center">
              <div className="min-w-0 space-y-2 px-3"><p className={roleText}>Best Man</p><Name>{e.bestMan}</Name></div>
              <div className="min-w-0 space-y-2 px-3"><p className={roleText}>Maid of Honor</p><Name>{e.maidOfHonor}</Name></div>
            </div>
          </div>
        </div>

        <Divider className="mt-16 sm:mt-20" />
        <div data-reveal className="mb-10 mt-8">
          <GroupTitle note="To guide us on our way">Secondary Sponsors</GroupTitle>
        </div>
        <div className="mx-auto grid max-w-4xl gap-12 divide-olive/40 sm:grid-cols-3 sm:gap-0 sm:divide-x">
          {e.secondarySponsors.map((s) => (
            <Role key={s.role} icon={s.icon} title={s.role} note={s.note}>{s.names.map((n) => <Name key={n}>{n}</Name>)}</Role>
          ))}
        </div>

        <Divider className="mt-16 sm:mt-20" />
        <div data-reveal className="mx-auto mt-8 grid max-w-3xl grid-cols-2 divide-x divide-olive/40 text-center">
          {([["Groomsmen", e.groomsmen], ["Bridesmaids", e.bridesmaids]] as const).map(([title, names]) => (
            <div key={title} className="min-w-0 px-1">
              <h2 className="script text-[min(8.4vw,2.25rem)] sm:text-[clamp(2.25rem,6vw,3.6rem)]">{title}</h2>
              <div className="mt-5 space-y-2 px-1">{names.map((n) => <Name key={n}>{n}</Name>)}</div>
            </div>
          ))}
        </div>

        <Divider className="mt-16 sm:mt-20" />
        <div data-reveal className="mb-10 mt-8">
          <GroupTitle note="To carry our symbol of love, treasure, and faith">Bearers</GroupTitle>
        </div>
        <div className="mx-auto grid max-w-4xl gap-12 divide-olive/40 sm:grid-cols-3 sm:gap-0 sm:divide-x">
          {e.bearers.map((b) => <Role key={b.role} icon={b.icon} title={b.role}><Name>{b.name}</Name></Role>)}
        </div>

        <Divider className="mt-16 sm:mt-20" />
        <div data-reveal className="mt-8">
          <GroupTitle note="To shower our path with blessings">Flower Girls</GroupTitle>
          <div className="mt-6 space-y-2 text-center">{e.flowerGirls.map((n) => <Name key={n}>{n}</Name>)}</div>
        </div>
        <div className="mb-24 mt-16 text-center sm:mb-0"><BackLink /></div>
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
