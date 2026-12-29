import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { artistById, posterShowsByArtist, ticketArtists, upcoming } from "./shows";

describe("The Limba April reschedule", () => {
  const limba = upcoming.filter((s) => s.artist === "the-limba");
  test("Warsaw moves to April 23", () => {
    assert.equal(limba.find((show) => show.city === "Варшава")?.date, "23.04");
  });
  test("Prague moves to April 24", () => {
    assert.equal(limba.find((show) => show.city === "Прага")?.date, "24.04");
  });
  test("Riga moves to April 25", () => {
    assert.equal(limba.find((show) => show.city === "Рига")?.date, "25.04");
  });
  test("Chisinau moves to April 28", () => {
    assert.equal(limba.find((show) => show.city === "Кишинев")?.date, "28.04");
  });
  test("Prague venue is OX CLUB", () => {
    assert.equal(limba.find((show) => show.city === "Прага")?.venue, "OX CLUB");
  });
  test("Riga venue is FIRST CLUB", () => {
    assert.equal(limba.find((show) => show.city === "Рига")?.venue, "FIRST CLUB");
  });
  test("The Limba is excluded from the tickets list", () => {
    assert.deepEqual(
      ticketArtists.map((a) => a.id),
      ["rocket-lildrughill", "instasamka"],
    );
  });
});
describe("INSTASAMKA World Tour 2027", () => {
  const insta = upcoming.filter((s) => s.artist === "instasamka");
  test("has thirteen shows", () => assert.equal(insta.length, 13));
  test("Tbilisi is Feb 24 at Mtatsminda Hall", () => {
    const s = insta.find((x) => x.city === "Тбилиси");
    assert.equal(s?.date, "24.02");
    assert.equal(s?.venue, "Mtatsminda Hall");
  });
  test("Vienna is Mar 7 at DAM DAM", () => {
    const s = insta.find((x) => x.city === "Вена");
    assert.equal(s?.date, "07.03");
    assert.equal(s?.venue, "DAM DAM");
  });
  test("Budapest is Mar 18 at Dürer Kert", () => {
    assert.equal(insta.find((x) => x.city === "Будапешт")?.date, "18.03");
  });
  test("Amsterdam is Mar 4 at Club Panama", () => {
    const s = insta.find((x) => x.city === "Амстердам");
    assert.equal(s?.date, "04.03");
    assert.equal(s?.venue, "Club Panama");
  });
  test("Cologne is Mar 5 at BOGEN 2", () => {
    const s = insta.find((x) => x.city === "Кёльн");
    assert.equal(s?.date, "05.03");
    assert.equal(s?.venue, "BOGEN 2");
  });
  test("Prague is Mar 8 at OX Club", () => {
    const s = insta.find((x) => x.city === "Прага");
    assert.equal(s?.date, "08.03");
    assert.equal(s?.venue, "OX Club");
  });
  test("Warsaw is Mar 9 at Oczki Club", () => {
    const s = insta.find((x) => x.city === "Варшава");
    assert.equal(s?.date, "09.03");
    assert.equal(s?.venue, "Oczki Club");
  });
  test("Berlin is Mar 12 at Säälchen", () => {
    const s = insta.find((x) => x.city === "Берлин");
    assert.equal(s?.date, "12.03");
    assert.equal(s?.venue, "Säälchen");
  });
  test("Chișinău is Mar 20 at Skal Club", () => {
    const s = insta.find((x) => x.city === "Кишинев");
    assert.equal(s?.date, "20.03");
    assert.equal(s?.venue, "Skal Club");
  });
  test("new shows all point to the impreza sales page", () => {
    for (const city of ["Амстердам", "Кёльн", "Прага", "Варшава", "Берлин", "Кишинев"]) {
      assert.equal(insta.find((x) => x.city === city)?.ticketUrl, "https://www.impreza.events/instasamka");
    }
  });
  test("announcement shows only the seven cities from the poster", () => {
    const poster = posterShowsByArtist("instasamka");
    assert.deepEqual(
      poster.map((s) => s.city),
      ["Тбилиси", "Батуми", "Ереван", "Барселона", "Франкфурт", "Вена", "Будапешт"],
    );
  });
  test("shows are sorted chronologically across months", () => {
    assert.equal(upcoming[0]?.city, "Тбилиси");
    assert.equal(upcoming.at(-1)?.city, "Кишинев");
    assert.equal(upcoming.at(-1)?.year, 2027);
    const dates = upcoming.map((s) => s.year * 10000 + Number(s.date.slice(3)) * 100 + Number(s.date.slice(0, 2)));
    assert.deepEqual(dates, [...dates].sort((a, b) => a - b));
  });
});
describe("Rocket & Lildrughill April 2027 tour", () => {
  test("ticket sales start Sunday, December 27, 2026 at 18:00 Frankfurt time", () => {
    assert.equal(artistById("rocket-lildrughill")?.saleStartsAt, "2026-12-27T18:00:00+01:00");
  });
  const shows = upcoming.filter((s) => s.artist === "rocket-lildrughill");
  const expected: [string, string, string][] = [
    ["Кёльн", "03.04", "BOGEN 2"],
    ["Франкфурт", "04.04", "DAS BETT"],
    ["Прага", "08.04", "OX Club"],
    ["Берлин", "10.04", "The Cloud"],
    ["Варшава", "11.04", "Proxima"],
    ["Братислава", "18.04", "Majestic Music Club"],
    ["Белград", "19.04", "Zappa Barka"],
  ];
  test("has seven shows, as on the poster", () => assert.equal(shows.length, 7));
  for (const [city, date, venue] of expected) {
    test(`${city} is ${date} at ${venue}`, () => {
      const s = shows.find((x) => x.city === city);
      assert.equal(s?.date, date);
      assert.equal(s?.venue, venue);
      assert.equal(s?.year, 2027);
    });
  }
  test("all seven cities link to their own sales pages", () => {
    const link = (city: string) => shows.find((s) => s.city === city)?.ticketUrl;
    assert.equal(link("Кёльн"), "https://shop.weeztix.com/0b3799cb-062f-47e2-a4e1-cd5ed82aaf04");
    assert.equal(link("Франкфурт"), "https://music.sphere.art/music/concerts/rocket-lildrughill-tour-frankfurt-copy-b86344");
    assert.equal(link("Прага"), "https://music.sphere.art/music/concerts/rocket-lildrughill-tour-prague-copy-aefd6f");
    assert.equal(link("Берлин"), "https://shop.weeztix.com/aefc598e-55b1-4cbe-8a8c-bc95547e1dee");
    assert.equal(link("Варшава"), "https://music.sphere.art/music/concerts/rocket-lildrughill-tour-warsaw-copy-2ef944");
    assert.equal(link("Братислава"), "https://shop.weeztix.com/53cd0452-eb36-11f0-a9cb-7e126431635e");
    assert.equal(link("Белград"), "https://music.sphere.art/music/concerts/rocket-lildrughill-tour-belgrade-copy-9a3b1a");
  });
});
