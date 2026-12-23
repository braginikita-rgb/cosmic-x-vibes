import { createFileRoute } from "@tanstack/react-router";
import { PresaleAnnounce } from "@/components/presale-announce";

export const Route = createFileRoute("/rocket-lildrughill")({
  head: () => ({
    meta: [
      { title: "Анонс скоро… | xXx Sound" },
      {
        name: "description",
        content: "Анонс скоро… — xXx Sound.",
      },
      { property: "og:title", content: "Анонс скоро…" },
      {
        property: "og:description",
        content: "Анонс скоро… — xXx Sound.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RocketLildrughill,
});

function RocketLildrughill() {
  return <PresaleAnnounce news />;
}
