import { Countdown } from "@/components/countdown";
import { QueueButton } from "@/components/queue-button";
import { artistById, showsByArtist } from "@/data/shows";
import { useDataText, useI18n } from "@/lib/i18n";

const ARTIST = "rocket-lildrughill" as const;

/** Announcement of the Rocket & Lildrughill tour with the sale countdown and the queue. */
export function PresaleAnnounce({ news = false }: { news?: boolean }) {
  const { lang } = useI18n();
  const d = useDataText();
  const ru = lang === "ru";
  const artist = artistById(ARTIST);
  const shows = showsByArtist(ARTIST);
  if (!artist?.saleStartsAt) return null;
  const Title = news ? "h1" : "h2";

  return (
    <section id="rocket-lildrughill" className="scroll-mt-28 bg-stage py-20 text-background sm:py-28">
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-y border-background/30 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.25em]">
          <span className="bg-accent px-3 py-1 text-accent-foreground">{ru ? "Новый анонс" : "New announcement"}</span>
          <span>{ru ? "Апрель 2027" : "April 2027"} · {artist.tour}</span>
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-16">
          <div>
            <Title className="sr-only">{artist.name}</Title>
            <video
              aria-label={ru ? "Цепочка SSG с бриллиантами" : "SSG diamond chain"}
              autoPlay={news}
              controls={!news}
              muted
              loop
              playsInline
              preload="none"
              poster="/media/ssg-diamonds-poster.webp"
              width={1280}
              height={720}
              className="aspect-video w-full border border-background/20 bg-stage object-contain"
            >
              <source media="(max-width: 640px)" src="/media/ssg-diamonds-854.mp4" type="video/mp4" />
              <source src="/media/ssg-diamonds-1280.mp4" type="video/mp4" />
            </video>
            <div className="mt-8">
              <Countdown target={artist.saleStartsAt} large />
            </div>
            <QueueButton artist={ARTIST} artistName={artist.name} className="mt-8" />
            <p className="mt-8 max-w-xl text-lg leading-relaxed text-background/75">
              {ru
                ? "Шесть концертов в Европе в апреле 2027. Продажи билетов скоро откроются — займите место в очереди заранее."
                : "Six shows across Europe in April 2027. Ticket sales open soon — take your place in the queue now."}
            </p>
          </div>

          <ul className="divide-y divide-background/20 self-start border-y border-background/20">
            {shows.map((show) => (
              <li key={show.id} className="flex items-baseline justify-between gap-4 py-5">
                <div>
                  <p className="text-lg sm:text-xl">{d.city(show.city)}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-background/60">{show.venue}</p>
                </div>
                <span className="font-display text-2xl leading-none sm:text-3xl">{show.date}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
