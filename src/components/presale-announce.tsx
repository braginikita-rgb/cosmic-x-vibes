import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Countdown } from "@/components/countdown";
import { QueueButton } from "@/components/queue-button";
import { artistById, showsByArtist } from "@/data/shows";
import { useDataText, useI18n } from "@/lib/i18n";

const ARTIST = "rocket-lildrughill" as const;

/** Announcement of the Rocket & Lildrughill tour with the sale countdown and the queue. */
export function PresaleAnnounce({ news = false }: { news?: boolean }) {
  const { t, lang } = useI18n();
  const d = useDataText();
  const ru = lang === "ru";
  const artist = artistById(ARTIST);
  const shows = showsByArtist(ARTIST);
  if (!artist?.saleStartsAt) return null;
  const Title = news ? "h1" : "h2";

  return (
    <section
      id="rocket-lildrughill"
      className="scroll-mt-28 bg-foreground py-20 text-background sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-5">
        <div className="flex justify-center border-y border-background/30 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.25em]">
          <span className="bg-accent px-3 py-1 text-accent-foreground">
            {ru ? "Новый анонс" : "New announcement"}
          </span>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] lg:items-center lg:gap-16">
          <figure className="relative">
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
            <figcaption className="absolute right-0 top-0 bg-accent px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.25em] text-accent-foreground">
              {ru ? "Апрель 2027" : "April 2027"}
            </figcaption>
          </figure>
          <div>
            <Title className="sr-only">{ru ? "Анонс скоро…" : "Coming soon…"}</Title>
            <div className="mb-10 flex justify-center text-center">
              <Countdown target={artist.saleStartsAt} large />
            </div>

            <ul className="divide-y divide-background/20 border-y border-background/20">
              {shows.map((show) => {
                const item = (
                  <>
                    <div className="min-w-0">
                      <p className="text-lg transition-colors group-hover:text-accent sm:text-xl">
                        {d.city(show.city)}
                      </p>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-background/60">
                        {show.venue}
                      </p>
                    </div>
                    <span className="font-display text-2xl leading-none sm:text-3xl">{show.date}</span>
                  </>
                );

                return (
                  <li key={show.id}>
                    {show.ticketUrl ? (
                      <a
                        href={show.ticketUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-baseline justify-between gap-4 py-5 transition-colors hover:bg-background/5"
                      >
                        {item}
                      </a>
                    ) : (
                      <div className="py-5">
                        <div className="flex items-baseline justify-between gap-4">{item}</div>
                        <div className="mt-3">
                          <QueueButton artist={ARTIST} label="PRE ORDER" small />
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>

            <Link
              to="/tickets"
              search={{ artist: ARTIST }}
              className="group mt-10 inline-flex items-center gap-6 bg-accent px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.28em] text-accent-foreground transition-opacity hover:opacity-90"
            >
              {t("poster.buy")}
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
