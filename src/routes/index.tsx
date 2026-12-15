import { createFileRoute } from "@tanstack/react-router";
import { HeroStage } from "@/components/hero-stage";
import { ArtistPoster } from "@/components/artist-poster";
import { PresaleAnnounce } from "@/components/presale-announce";
import { PresaleMerch } from "@/components/presale-merch";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "xXx Sound — концерты, билеты, мерч" },
      {
        name: "description",
        content:
          "Концертная организация xXx Sound: анонсы ближайших шоу, билеты, мерч и наши соцсети.",
      },
      { property: "og:title", content: "xXx Sound — концерты, билеты, мерч" },
      {
        property: "og:description",
        content: "Анонсы ближайших концертов, мерч и соцсети xXx Sound.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preload", as: "image", href: "/media/hero-poster.webp", fetchPriority: "high" },
      { rel: "prefetch", as: "document", href: "/media/chrome-xxx.html" },
    ],
  }),

  component: Index,
});

function Index() {
  return (
    <>
      <h1 className="sr-only">xXx Sound — концертная организация</h1>
      <HeroStage />
      <PresaleAnnounce />
      <ArtistPoster artist="instasamka" id="instasamka" />
      <div className="bg-foreground"><div className="mx-auto h-px max-w-7xl bg-background/20" /></div>
      <ArtistPoster />
      <PresaleMerch compact />
    </>
  );
}
