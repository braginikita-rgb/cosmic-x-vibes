import { createFileRoute } from "@tanstack/react-router";
import { PresaleAnnounce } from "@/components/presale-announce";

export const Route = createFileRoute("/rocket-lildrughill")({
  head: () => ({
    meta: [
      { title: "ROCKET × LILDRUGHILL — Europe Tour 2027 | xXx Sound" },
      {
        name: "description",
        content:
          "ROCKET × LILDRUGHILL — Europe Tour 2027: Кёльн, Франкфурт, Прага, Варшава, Братислава, Белград. Таймер до старта продаж и запись PRE ORDER.",
      },
      { property: "og:title", content: "ROCKET × LILDRUGHILL — Europe Tour 2027" },
      {
        property: "og:description",
        content: "Анонс апрельского тура 2027, таймер до старта продаж и запись PRE ORDER.",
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
