import { Art, Butterfly, Corners, Icon } from "@/components/art";
import { Motion } from "@/components/Motion";
import { BackLink, Divider, Heading, Photo, pill, Section } from "@/components/ui";
import { couple, date, dressCode, faqs, helpList, palette, photos, reminders, timeline, venue } from "@/content";

export const metadata = { title: `The Details — ${couple.groom} & ${couple.bride}` };

const names = `${couple.groom} & ${couple.bride}`;

export default function Details() {
  return (
    <>
      <Venue />
      <DressCode />
      <Timeline />
      <Questions />
      <Reminders />
      <Footer />
      <Motion />
    </>
  );
}

function Venue() {
  return (
    <section className="relative overflow-hidden pb-24">
      <header className="relative mx-auto h-[clamp(15rem,36vw,27rem)] max-w-[100rem]">
        <div className="wash appear absolute inset-0 sm:inset-x-[7%]" style={{ animationDuration: "0.5s" }}>
          <Photo src={photos.details} eager sizes="100vw" focus="50% 25%" />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(35_38_12/0.62),rgb(35_38_12/0.35)_55%,transparent_80%)]" />
        </div>
        <h1 className="script rise absolute inset-x-0 bottom-[24%] text-center text-[clamp(3.1rem,8.5vw,7.5rem)] text-white! [text-shadow:0_2px_18px_rgb(30_32_8/0.75)] sm:bottom-auto sm:left-[15%] sm:right-auto sm:top-[30%]">The Finer Details</h1>
      </header>
      <Corners eager only={[0, 1]} />
      <div className="relative mx-auto max-w-6xl px-5 sm:px-10">
        <div className="relative mt-10 text-center">
          <Butterfly className="-top-6 right-0 w-12 sm:right-[2%] sm:w-16" />
          <Butterfly className="left-0 top-24 hidden w-14 sm:block" flip />
          <Heading>Save the Date</Heading>
          <p data-reveal className="mt-1 text-xl text-olive sm:text-2xl">{date.long} <span aria-hidden>·</span> <span className="italic">{date.time}</span></p>
          <p data-reveal className="mx-auto mt-3 max-w-xl italic">We can&apos;t wait to celebrate our special day with you! Here&apos;s everything you need to know.</p>
        </div>
        <article data-reveal className="mt-8 flex flex-col items-center text-center">
          <Art id={venue.art} sizes="(max-width: 768px) 88vw, 36rem" className="w-full max-w-xl" />
          <p className="caps mt-3 text-lg font-semibold text-olive">{venue.label}</p>
          <h2 className="text-2xl font-semibold italic text-olive sm:text-3xl">{venue.name}</h2>
          <p className="mb-5 text-lg sm:text-xl">{venue.address}</p>
          <a href={venue.map} target="_blank" rel="noreferrer" aria-label={`View map for ${venue.name}`} className={pill}><Icon name="pin" />View map</a>
        </article>
      </div>
    </section>
  );
}

function DressCode() {
  return (
    <Section id="dress-code">
      <Butterfly className="left-[14%] top-4 hidden w-14 md:block" flip />
      <Butterfly className="right-[14%] top-12 hidden w-14 md:block" />
      <Heading>Dress Code</Heading>
      <div className="mt-8 grid gap-14 md:grid-cols-3 md:gap-0 md:divide-x md:divide-olive/40">
        {dressCode.map((d, g) => (
          <div key={d.group} data-reveal className="flex flex-col items-center px-1 text-center md:px-4">
            <h3 className="rounded-full bg-olive px-7 py-2 text-xl text-ivory lg:text-2xl">{d.group}</h3>
            <div className="mt-6 flex w-full max-w-sm items-end justify-center">
              {d.outfits.map((id) => (
                <Art key={id} id={id} sizes="(max-width: 768px) 30vw, 9rem" className={id.includes("suit") ? "-mx-[1%] w-[24%]" : d.outfits.length > 3 ? "w-[29%]" : "w-[37%]"} />
              ))}
            </div>
            <p className="mt-5 max-w-sm text-lg leading-snug lg:text-xl">{d.note}</p>
            {photos.dressCode[g] && (
              <div className="relative mt-8 h-32 w-full overflow-hidden rounded-3xl md:hidden"><Photo src={photos.dressCode[g]} sizes="90vw" focus={g ? "50% 45%" : "50% 25%"} /></div>
            )}
          </div>
        ))}
      </div>
      <ul data-reveal aria-label="Wedding colors" className="mt-12 flex flex-wrap justify-center gap-[clamp(0.6rem,2.2vw,1.75rem)]">
        {palette.map((c) => <li key={c} className="size-[clamp(2.4rem,7vw,5.5rem)] rounded-full shadow-[inset_0_0_14px_rgb(91_70_50/0.22)]" style={{ background: c }} />)}
      </ul>
    </Section>
  );
}

function Timeline() {
  return (
    <Section id="timeline">
      <div aria-hidden className="pointer-events-none absolute inset-y-0 -left-10 hidden w-64 flex-col justify-center gap-10 lg:flex" data-parallax="-30"><Art id="florals/left-spray" sizes="16rem" className="w-full" /></div>
      <div aria-hidden className="pointer-events-none absolute inset-y-0 -right-10 hidden w-60 flex-col justify-center lg:flex" data-parallax="40"><Art id="florals/right-spray" sizes="15rem" className="w-full" /></div>
      <Butterfly className="right-[16%] top-[30%] hidden w-14 lg:block" />
      <Heading caps="Wedding">Timeline</Heading>
      <div data-reveal className="vignette relative mx-auto mt-2 h-56 w-full max-w-md md:hidden"><Photo src={photos.timeline} sizes="90vw" focus="60% 50%" /></div>
      <ol className="relative mx-auto mt-8 max-w-3xl">
        <span aria-hidden data-draw className="absolute inset-y-6 left-[33%] w-0.5 bg-olive/80" />
        {timeline.map((t) => (
          <li key={t.label} data-step className="relative grid grid-cols-[33%_32%_1fr] items-center py-2.5 text-olive sm:grid-cols-[33%_30%_1fr]">
            <p className="pr-5 text-right text-lg font-semibold tabular-nums lining-nums sm:pr-10 sm:text-3xl"><time>{t.time}</time></p>
            <span aria-hidden data-dot className="absolute left-[33%] top-1/2 -ml-[5px] -mt-1.5 size-3 rounded-full bg-olive" />
            <Art id={t.icon} sizes="11rem" className="mx-auto max-h-28 w-[78%] object-contain sm:w-[72%]" />
            <p className="text-lg font-semibold leading-tight sm:text-3xl">{t.label}</p>
          </li>
        ))}
      </ol>
      <Divider className="mt-10 max-w-md!" />
    </Section>
  );
}

function Questions() {
  const half = Math.ceil(faqs.length / 2);
  return (
    <Section id="faq">
      <div data-reveal className="relative mx-auto h-[clamp(13rem,26vw,19rem)] w-[clamp(15rem,32vw,24rem)]">
        <div className="vignette absolute inset-0"><Photo src={photos.faq} sizes="24rem" focus="50% 30%" /></div>
        <Art id="florals/left-spray" sizes="12rem" className="absolute -left-[24%] top-[6%] w-[46%]" />
        <Art id="florals/right-spray" sizes="12rem" className="absolute -right-[22%] top-[10%] w-[44%]" />
      </div>
      <Heading className="-mt-4">FAQs</Heading>
      <p data-reveal className="caps mt-1 text-center text-sm text-olive sm:text-lg">Frequently Asked Questions</p>
      <div className="mx-auto mt-10 grid max-w-5xl gap-x-14 md:grid-cols-2">
        {[faqs.slice(0, half), faqs.slice(half)].map((list, column) => (
          <div key={column} className="max-md:space-y-3 max-md:first:mb-3">
            {list.map((f, i) => (
              <details key={f.q} name="faq" open={column === 0 && i === 0} className="faq group border-olive/70 max-md:rounded-3xl max-md:border max-md:bg-ivory/60 max-md:px-5 md:border-t md:last:border-b">
                <summary className="flex min-h-13 cursor-pointer items-center justify-between gap-4 py-3 text-xl font-semibold leading-snug text-olive md:px-3">
                  <h3>{f.q}</h3>
                  <span aria-hidden className="relative size-4 shrink-0 before:absolute before:inset-x-0 before:top-1/2 before:h-0.5 before:-translate-y-1/2 before:bg-current after:absolute after:inset-y-0 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:bg-current after:transition-transform group-open:after:scale-y-0" />
                </summary>
                <div className="flex items-start gap-4 pb-5 md:px-3">
                  <Art id={f.icon} sizes="64px" className="w-14 shrink-0" />
                  <p className="text-lg leading-snug">{f.a}</p>
                </div>
              </details>
            ))}
          </div>
        ))}
      </div>
    </Section>
  );
}

function Reminders() {
  return (
    <Section id="reminders" className="lg:min-h-0! lg:pb-28">
      <Butterfly className="left-[8%] top-2 hidden w-14 md:block" flip />
      <Heading>Reminders</Heading>
      <ul className="mx-auto mt-8 grid max-w-3xl grid-cols-3 divide-x divide-sage/50">
        {reminders.map((r) => (
          <li key={r.label} data-reveal className="flex flex-col items-center gap-3 px-2 text-center text-lg leading-tight text-olive sm:text-2xl">
            <Art id={r.icon} sizes="9rem" className="h-[clamp(5rem,13vw,8.5rem)]! w-auto object-contain" />
            {r.label}
          </li>
        ))}
      </ul>
      <Divider className="mt-10" />
      <h2 data-reveal className="script mt-6 text-center text-[clamp(2.75rem,6vw,4.5rem)]">How you can help</h2>
      <ul data-reveal className="mx-auto mt-5 grid max-w-4xl gap-x-12 gap-y-3 md:grid-cols-2">
        {helpList.map((h) => (
          <li key={h} className="flex items-center gap-4 text-xl text-olive max-md:mx-auto max-md:w-full max-md:max-w-sm">
            <Art id="keepsakes/leaf-bullet" sizes="48px" className="w-9 shrink-0" />{h}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Footer() {
  return (
    <footer className="relative -mt-8 h-[clamp(26rem,42vw,38rem)] overflow-hidden">
      <div className="fade-top absolute inset-0">
        <Photo src={photos.footer} sizes="100vw" focus="20% 27%" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(35_38_12/0.55),rgb(35_38_12/0.3)_60%,transparent)]" />
      </div>
      <div data-reveal className="absolute inset-x-0 top-[17%] text-center text-white [text-shadow:0_2px_16px_rgb(30_32_8/0.8)] md:right-[30%]">
        <p className="script names text-[clamp(3.25rem,8vw,6.5rem)] text-white!">{names}</p>
        <p className="caps text-xl sm:text-2xl">{date.short}</p>
      </div>
      <BackLink className="absolute bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap hover:-translate-x-1/2 md:left-12 md:translate-x-0 md:hover:translate-x-0" />
    </footer>
  );
}
