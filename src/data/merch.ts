export type LocalizedText = { ru: string; en: string };

// Every merch item shows its fabric composition under the description.
export const MERCH_COMPOSITION: LocalizedText = { ru: "80% хлопок", en: "80% cotton" };

export type MerchProduct = {
  id: string;
  nameKey: "merch.presaleTee" | "merch.presaleHoodie";
  currentPrice: number;
  previousPrice: number;
  image: string;
  buyUrl: string;
  composition: LocalizedText;
};

export const presaleProducts: ReadonlyArray<MerchProduct> = [
  {
    id: "eastern-eu-tour-tee",
    nameKey: "merch.presaleTee",
    currentPrice: 35,
    previousPrice: 50,
    image: "/media/presale-tee.webp",
    buyUrl: "https://music.sphere.art/music/concerts/the-limba-eastern-europe-tour-4f0d3e/merch",
    composition: MERCH_COMPOSITION,
  },
  {
    id: "eastern-eu-tour-hoodie",
    nameKey: "merch.presaleHoodie",
    currentPrice: 75,
    previousPrice: 90,
    image: "/media/presale-hoodie.webp",
    buyUrl: "https://music.sphere.art/music/concerts/the-limba-eastern-europe-tour-4f0d3e/merch",
    composition: MERCH_COMPOSITION,
  },
];

export type InstaMerchProduct = {
  id: "tee" | "hoodie" | "white-hoodie";
  label: LocalizedText;
  images: string[];
  name: LocalizedText;
  text: LocalizedText;
  price: number;
  composition: LocalizedText;
};

export const instasamkaProducts: ReadonlyArray<InstaMerchProduct> = [
  {
    id: "tee",
    label: { ru: "Футболка", en: "T-shirt" },
    images: [
      "insta-tee-front",
      "insta-tee-back",
      "insta-tee-model-1",
      "insta-tee-model-2",
    ],
    name: { ru: "Футболка Popstar", en: "Popstar T-shirt" },
    text: {
      ru: "Приталенная футболка с розовым принтом: звезда и надпись popstar спереди, instasamka на спине.",
      en: "Fitted tee with a pink print: star and popstar script on the front, instasamka on the back.",
    },
    price: 35,
    composition: MERCH_COMPOSITION,
  },
  {
    id: "hoodie",
    label: { ru: "Кофта", en: "Hoodie" },
    images: [
      "insta-hoodie-front",
      "insta-hoodie-back",
      "insta-hoodie-model-1",
      "insta-hoodie-model-2",
      "insta-hoodie-model-3",
      "insta-hoodie-model-4",
    ],
    name: { ru: "Кофта Popstar на молнии", en: "Popstar zip hoodie" },
    text: {
      ru: "Оверсайз-худи на молнии со стразами: звезда и надпись Insta Samka спереди, Popstar на спине.",
      en: "Oversized zip hoodie with rhinestones: star and Insta Samka script on the front, Popstar on the back.",
    },
    price: 80,
    composition: MERCH_COMPOSITION,
  },
  {
    id: "white-hoodie",
    label: { ru: "Белая кофта", en: "White hoodie" },
    images: [
      "insta-white-hoodie-front",
      "insta-white-hoodie-back",
      "insta-white-hoodie-model-1",
      "insta-white-hoodie-model-2",
      "insta-white-hoodie-model-3",
      "insta-white-hoodie-model-4",
    ],
    name: { ru: "Белая кофта Popstar на молнии", en: "White Popstar zip hoodie" },
    text: {
      ru: "Белое оверсайз-худи на молнии: розовый принт Popstar спереди, Popstar Insta Samka на спине и звезда из страз на капюшоне.",
      en: "White oversized zip hoodie: pink Popstar print on the front, Popstar Insta Samka on the back and a rhinestone star on the hood.",
    },
    price: 80,
    composition: MERCH_COMPOSITION,
  },
];

/** INSTASAMKA merch stays hidden on the site until the owner says to show it. */
export const INSTASAMKA_MERCH_LIVE = false;
