import assert from "node:assert/strict";
import { describe, it } from "node:test";
import * as React from "react";
import { render } from "@react-email/render";
import { artistById, showsByArtist } from "../data/shows";
import { template } from "./email-templates/presale-queue-confirmation";
import {
  PRESALE_CONSENT_VERSION,
  handlePresaleSignup,
  isAllowedOrigin,
  presaleQueueSchema,
  type PresaleQueueDeps,
  type PresaleSendResult,
} from "./presale-queue";

const SITE = "https://xxxsoundxxx.com";

function signup(body: unknown, origin = SITE) {
  return new Request("https://cosmic-x-vibes.lovable.app/api/presale-queue", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: origin },
    body: JSON.stringify(body),
  });
}

/** In-memory queue and a recording mail sender: no database row and no email is ever created by these tests. */
function fakeDeps(send: () => Promise<PresaleSendResult> = async () => ({ sent: true })) {
  const entries: { email: string; consentVersion: string }[] = [];
  const sent: { email: string; lang: string; position: number; entryId: number }[] = [];
  const errors: string[] = [];
  const deps: PresaleQueueDeps = {
    async join({ email, consentVersion }) {
      const key = email.toLowerCase();
      let index = entries.findIndex((entry) => entry.email === key);
      if (index === -1) index = entries.push({ email: key, consentVersion }) - 1;
      return { position: 101 + index, entryId: index + 1 };
    },
    async sendConfirmation(input) {
      sent.push(input);
      return send();
    },
    onError(event) {
      errors.push(event);
    },
  };
  return { deps, entries, sent, errors };
}

const valid = { artist: "rocket-lildrughill", email: "fan@example.com", lang: "ru", consent: true };

describe("presale queue signup", () => {
  it("accepts a consented signup in either site language", () => {
    assert.deepEqual(presaleQueueSchema.parse({ ...valid, email: "  fan@example.com " }), valid);
    assert.equal(presaleQueueSchema.safeParse({ ...valid, lang: "en" }).success, true);
  });

  it("rejects invalid emails and unsupported artists", () => {
    assert.equal(presaleQueueSchema.safeParse({ ...valid, email: "not-an-email" }).success, false);
    assert.equal(presaleQueueSchema.safeParse({ ...valid, artist: "the-limba" }).success, false);
  });

  it("refuses a signup without consent on the server and saves nothing", async () => {
    for (const consent of [undefined, false, "true"]) {
      const { deps, entries, sent } = fakeDeps();
      const response = await handlePresaleSignup(signup({ ...valid, consent }), deps);
      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), { error: "consent_required" });
      assert.equal(entries.length, 0);
      assert.equal(sent.length, 0);
    }
  });

  it("saves the consent version and reports the email as sent, in Russian and English", async () => {
    for (const lang of ["ru", "en"]) {
      const { deps, entries, sent } = fakeDeps();
      const response = await handlePresaleSignup(signup({ ...valid, lang }), deps);
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { position: 101, email: "sent" });
      assert.deepEqual(entries, [{ email: "fan@example.com", consentVersion: PRESALE_CONSENT_VERSION }]);
      assert.deepEqual(sent, [{ email: "fan@example.com", lang, position: 101, entryId: 1 }]);
    }
  });

  it("keeps the signup when the email fails, and tells the two apart", async () => {
    const failing = fakeDeps(async () => {
      throw new Error("mail for fan@example.com refused");
    });
    const failed = await handlePresaleSignup(signup(valid), failing.deps);
    assert.equal(failed.status, 200);
    assert.deepEqual(await failed.json(), { position: 101, email: "failed" });
    assert.equal(failing.entries.length, 1);
    assert.deepEqual(failing.errors, ["email_failed"]);

    const suppressed = fakeDeps(async () => ({ sent: false, reason: "recipient_suppressed" }));
    const response = await handlePresaleSignup(signup(valid), suppressed.deps);
    assert.deepEqual(await response.json(), { position: 101, email: "suppressed" });
  });

  it("gives a repeat signup its original place and the same email key", async () => {
    const { deps, entries, sent } = fakeDeps();
    await handlePresaleSignup(signup(valid), deps);
    await handlePresaleSignup(signup({ ...valid, email: "second@example.com" }), deps);
    const again = await handlePresaleSignup(signup({ ...valid, email: "FAN@example.com" }), deps);
    assert.deepEqual(await again.json(), { position: 101, email: "sent" });
    assert.equal(entries.length, 2);
    assert.equal(sent[2]?.entryId, sent[0]?.entryId);
  });

  it("reports a queue failure without sending an email", async () => {
    const { deps, sent, errors } = fakeDeps();
    deps.join = async () => {
      throw new Error("down");
    };
    const response = await handlePresaleSignup(signup(valid), deps);
    assert.equal(response.status, 502);
    assert.equal(sent.length, 0);
    assert.deepEqual(errors, ["queue_failed"]);
  });

  it("answers the site, the published address and this project's previews, and nobody else", async () => {
    const allowed = [
      SITE,
      "https://www.xxxsoundxxx.com",
      "https://cosmic-x-vibes.lovable.app",
      "https://id-preview--d9bb9a6e-bbc3-4a98-b93f-8608efc2f5fa.lovable.app",
      "http://localhost:8080",
    ];
    for (const origin of allowed) {
      assert.equal(isAllowedOrigin(origin), true, origin);
      const preflight = await handlePresaleSignup(
        new Request("https://cosmic-x-vibes.lovable.app/api/presale-queue", { method: "OPTIONS", headers: { Origin: origin } }),
        fakeDeps().deps,
      );
      assert.equal(preflight.status, 204);
      assert.equal(preflight.headers.get("Access-Control-Allow-Origin"), origin);
      const response = await handlePresaleSignup(signup(valid, origin), fakeDeps().deps);
      assert.equal(response.headers.get("Access-Control-Allow-Origin"), origin);
    }

    for (const origin of ["https://evil.example", "http://xxxsoundxxx.com", "https://xxxsoundxxx.com.evil.example", "https://other.lovable.app"]) {
      const { deps, entries } = fakeDeps();
      const response = await handlePresaleSignup(signup(valid, origin), deps);
      assert.equal(response.status, 403, origin);
      assert.equal(response.headers.get("Access-Control-Allow-Origin"), null);
      assert.equal(entries.length, 0);
    }
  });
});

describe("presale confirmation email", () => {
  const artist = artistById("rocket-lildrughill");
  const secrets = [
    "rocket",
    "lildrughill",
    "europe tour",
    "2027",
    "april",
    "апрел",
    "кёльн",
    "франкфурт",
    "прага",
    "варшав",
    "братислав",
    "белград",
    "cologne",
    "frankfurt",
    "prague",
    "warsaw",
    "bratislava",
    "belgrade",
    ...(artist ? [artist.name, artist.tour] : []),
    ...showsByArtist("rocket-lildrughill").flatMap((show) => [show.city, show.venue, show.date]),
  ].map((word) => word.toLowerCase());

  for (const lang of ["ru", "en"] as const) {
    it(`shows the real number and reveals nothing about the show (${lang})`, async () => {
      const data = { lang, position: 137 };
      const element = React.createElement(template.component, data);
      const html = await render(element);
      const text = await render(element, { plainText: true });
      const subject = template.subject(data);

      assert.equal(subject, lang === "ru" ? "Ты в списке. Следи за таймером" : "You're on the list. Watch the timer");
      for (const part of [html, text]) {
        assert.ok(part.includes("137"));
        assert.ok(part.includes(lang === "ru" ? "Твой номер в очереди" : "Your queue number"));
        assert.ok(part.includes("https://xxxsoundxxx.com/privacy-policy"));
        assert.ok(part.includes("info@xxxsoundxxx.com"));
        assert.ok(part.includes(lang === "ru" ? "не бронирует билет" : "does not reserve a ticket"));
      }
      assert.ok(html.includes(lang === "ru" ? "Твой номер в очереди внутри" : "Your queue number is inside"));
      for (const part of [subject, html, text]) {
        const lower = part.toLowerCase();
        for (const word of secrets) assert.equal(lower.includes(word), false, `"${word}" leaked`);
      }
    });
  }
});
