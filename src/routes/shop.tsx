import { createFileRoute } from "@tanstack/react-router";
import { InstasamkaMerch } from "@/components/instasamka-merch";
import { INSTASAMKA_MERCH_LIVE } from "@/data/merch";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Магазин мерча — xXx Sound" },
      {
        name: "description",
        content:
          "Магазин мерча xXx Sound. Новые коллекции скоро появятся.",
      },
      { property: "og:title", content: "Магазин мерча — xXx Sound" },
      { property: "og:description", content: "Магазин мерча xXx Sound. Новые коллекции скоро появятся." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Shop,
});

function Shop() {
  const { t } = useI18n();
  return (
    <>
      {INSTASAMKA_MERCH_LIVE ? <InstasamkaMerch /> : (
        <section className="flex min-h-[60vh] items-center justify-center bg-background px-5 py-24 text-center">
          <h1 className="text-5xl sm:text-7xl">{t("shop.title")}</h1>
        </section>
      )}
    </>
  );
}
