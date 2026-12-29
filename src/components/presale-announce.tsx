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
    <section
      id="rocket-lildrughill"
      className="scroll-mt-28 bg-stage py-20 text-background sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex justify-center border-y border-background/30 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.25em]">
          <span className="bg-accent px-3 py-1 text-accent-foreground">
            {ru ? "Новый анонс" : "New announcement"}
          </span>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
          <img
            src="/media/tour-europe-2027.webp"
            srcSet="/media/tour-europe-2027-500.webp 500w, /media/tour-europe-2027.webp 1086w"
            sizes="(max-width: 1024px) 100vw, 45vw"
            alt={ru ? "Афиша тура, апрель 2027" : "Tour poster, April 2027"}
            width={1086}
            height={1448}
            loading={news ? "eager" : "lazy"}
            fetchPriority={news ? "high" : "auto"}
            decoding="async"
            className="mx-auto w-full max-w-xl"
          />
          <div className="text-center">
            <Title className="sr-only">{ru ? "Анонс скоро…" : "Coming soon…"}</Title>
            <div className="flex justify-center text-center">
              <Countdown target={artist.saleStartsAt} large />
            </div>

            <p className="mt-8 font-mono text-sm font-bold uppercase tracking-[0.3em] text-accent">
              APRIL 2027
            </p>
            <ul className="mx-auto mt-8 grid max-w-2xl gap-y-6">
              {shows.map((show) => (
                <li
                  key={show.id}
                  className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 text-left"
                >
                  <span className="font-display text-2xl leading-none tabular-nums sm:text-3xl">
                    {show.date}
                  </span>
                  <div className="min-w-0">
                    <p className="text-lg sm:text-xl">{d.city(show.city)}</p>
                    <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-background/60">
                      {show.venue}
                    </p>
                  </div>
                  {show.ticketUrl ? (
                    <a
                      href={show.ticketUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="bg-accent px-5 py-2 text-center font-mono text-[10px] font-bold uppercase tracking-[0.22em] text-accent-foreground transition-opacity hover:opacity-90"
                    >
                      {ru ? "Купить" : "Buy"}
                    </a>
                  ) : (
                    <QueueButton artist={ARTIST} label="PRE ORDER" small />
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
