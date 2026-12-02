import { useState } from "react";
import { SectionHeading } from "@/components/section-heading";
import { instasamkaProducts } from "@/data/merch";
import { useI18n } from "@/lib/i18n";

const BUY_URL = "https://www.impreza.events/instasamka";
const SIZES = ["XS", "S", "M", "L", "XL"] as const;

export function InstasamkaMerch() {
  const { lang } = useI18n();
  const ru = lang === "ru";
  const [activeProduct, setActiveProduct] = useState(0);
  const [active, setActive] = useState(0);
  const [size, setSize] = useState<string | null>(null);

  const product = instasamkaProducts[activeProduct] ?? instasamkaProducts[0]!;
  const img = product.images[active] ?? product.images[0]!;

  function openProduct(index: number) {
    setActiveProduct(index);
    setActive(0);
    setSize(null);
  }

  return (
    <section className="border-t border-border bg-background">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:py-24">
        <SectionHeading tag="INSTASAMKA" title="MERCH" />

        <div className="mt-8 flex flex-wrap gap-2">
          {instasamkaProducts.map((p, i) => (
            <button
              key={p.id}
              type="button"
              onClick={() => openProduct(i)}
              aria-pressed={i === activeProduct}
              className={`border px-5 py-3 font-mono text-[11px] font-bold uppercase tracking-[0.22em] transition-colors ${
                i === activeProduct
                  ? "border-accent bg-accent text-white"
                  : "border-foreground hover:border-accent hover:text-accent"
              }`}
            >
              {ru ? p.label.ru : p.label.en}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-8 md:grid-cols-2 md:gap-12">
          <div>
            <img
              src={`/media/${img}.webp`}
              srcSet={`/media/${img}-500.webp 500w, /media/${img}.webp 1000w`}
              sizes="(max-width: 768px) 100vw, 50vw"
              alt={ru ? `${product.name.ru}` : `${product.name.en}`}
              width={1000}
              height={1250}
              decoding="async"
              className="aspect-[4/5] w-full bg-card object-cover"
            />
            <div
              className="mt-3 grid gap-2"
              style={{ gridTemplateColumns: `repeat(${product.images.length}, minmax(0, 1fr))` }}
            >
              {product.images.map((name, i) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`${ru ? "Фото" : "Photo"} ${i + 1}`}
                  className={`overflow-hidden border-2 ${i === active ? "border-accent" : "border-transparent"}`}
                >
                  <img
                    src={`/media/${name}-500.webp`}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/5] w-full object-cover"
                  />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-accent">
              INSTASAMKA World Tour 2027
            </p>
            <h3 className="mt-3 font-sans text-3xl font-black uppercase leading-tight sm:text-4xl">
              {ru ? product.name.ru : product.name.en}
            </h3>
            <p className="mt-4 text-muted-foreground">{ru ? product.text.ru : product.text.en}</p>

            <p className="mt-5 border-l-2 border-accent pl-3 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-foreground">
              {ru ? "Состав" : "Composition"}
              <span className="ml-2 text-accent">
                {ru ? product.composition.ru : product.composition.en}
              </span>
            </p>

            <p className="mt-6 font-mono text-2xl font-black text-accent" aria-label={`${product.price} euro`}>
              €{product.price}
            </p>

            <p className="mt-6 font-mono text-[11px] font-semibold uppercase tracking-[0.25em] text-muted-foreground">
              {ru ? "Размер" : "Size"}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {SIZES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSize(s)}
                  aria-pressed={size === s}
                  className={`min-w-14 border px-4 py-3 font-mono text-sm font-bold transition-colors ${
                    size === s
                      ? "border-accent bg-accent text-white"
                      : "border-foreground hover:border-accent hover:text-accent"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <a
              href={BUY_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 flex w-full items-center justify-center bg-accent px-5 py-4 font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-accent/90"
            >
              {ru ? "Купить" : "Buy"}
              {size ? ` · ${size}` : ""}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
