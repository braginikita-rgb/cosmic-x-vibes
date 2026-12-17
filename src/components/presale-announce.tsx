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
        <div className="flex justify-center border-y border-background/30 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.25em]">
          <span className="bg-accent px-3 py-1 text-accent-foreground">{ru ? "Новый анонс" : "New announcement"}</span>
        </div>

        <div className="mx-auto mt-10 max-w-4xl text-center">
          <Title className="sr-only">{artist.name}</Title>
          <video
            aria-label={ru ? "Цепочка SSG с бриллиантами" : "SSG diamond chain"}
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            poster="/media/ssg-diamonds-poster.webp"
            width={1280}
            height={720}
            className="aspect-video w-full bg-stage object-contain"
          >
            <source media="(max-width: 640px)" src="/media/ssg-diamonds-854.mp4" type="video/mp4" />
            <source src="/media/ssg-diamonds-1280.mp4" type="video/mp4" />
          </video>
          <div className="mt-8 flex justify-center text-center">
            <Countdown target={artist.saleStartsAt} large />
          </div>

          <p className="mt-8 font-mono text-sm font-bold uppercase tracking-[0.3em] text-accent">APRIL 2027</p>
          <ul className="mx-auto mt-8 grid max-w-2xl gap-y-6">
            {shows.map((show) => (
              <li key={show.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 text-left">
                <div className="min-w-0">
                  <p className="text-lg sm:text-xl">{d.city(show.city)}</p>
                  <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.25em] text-background/60">{show.venue}</p>
                </div>
                <QueueButton artist={ARTIST} artistName={artist.name} label="PRE ORDER" small />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
