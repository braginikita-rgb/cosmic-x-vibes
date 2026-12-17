import assert from "node:assert/strict";
import { describe, it } from "node:test";
import * as React from "react";
import { render } from "@react-email/render";
import { template } from "./email-templates/presale-queue-confirmation";
import { sendHostingerMail, type HostingerMessage, type HostingerOutcome } from "./hostinger-mail.server";
import { sendPresaleConfirmation, type PresaleConfirmationDeps } from "./presale-confirmation";
import { handlePresaleSignup, presaleUnsubscribeMailto } from "./presale-queue";

// Nothing here reaches the network: fetch and the database are replaced, and addresses are example.com only.
const TOKEN = "test-token-not-real";
const MESSAGE: HostingerMessage = { to: "fan@example.com", subject: "s", html: "<p>h</p>", text: "t" };

function fakeFetch(answer: () => Response | Promise<Response>) {
  const calls: { url: string; init: RequestInit }[] = [];
  const impl = (async (url: RequestInfo | URL, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return answer();
  }) as typeof fetch;
  return { impl, calls };
}

const json = (status: number, code: string, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify({ error: `refused fan@example.com ${TOKEN}`, code }), { status, headers });

describe("Hostinger mail request", () => {
  it("posts one fixed-sender message to the mailbox send address and never follows redirects", async () => {
    const { impl, calls } = fakeFetch(() => new Response(null, { status: 204 }));
    assert.deepEqual(await sendHostingerMail(MESSAGE, TOKEN, impl), { kind: "accepted" });
    assert.equal(calls.length, 1);
    const call = calls[0]!;
    assert.equal(call.url, "https://api.mail.hostinger.com/api/v1/mailboxes/AC851262bc112a7380b9166806775e/send");
    assert.equal(call.init.method, "POST");
    assert.equal(call.init.redirect, "manual");
    assert.ok(call.init.signal instanceof AbortSignal);
    assert.equal(new Headers(call.init.headers).get("Authorization"), `Bearer ${TOKEN}`);
    assert.deepEqual(JSON.parse(String(call.init.body)), {
      to: ["fan@example.com"],
      displayName: "xXx Sound",
      subject: "s",
      html: "<p>h</p>",
      text: "t",
    });
  });

  it("sorts refusals into retry, failed and uncertain without leaking the token or the address", async () => {
    const cases: [() => Response | Promise<Response>, HostingerOutcome][] = [
      [() => json(422, "ERR_VALIDATION_FAILED"), { kind: "failed", code: "ERR_VALIDATION_FAILED" }],
      [() => json(404, "ERR_MAILBOX_NOT_FOUND"), { kind: "failed", code: "ERR_MAILBOX_NOT_FOUND" }],
      [() => json(401, "ERR_UNAUTHORIZED"), { kind: "retry", code: "ERR_UNAUTHORIZED", retryAfterSeconds: 3600 }],
      [() => json(403, "ERR_FORBIDDEN"), { kind: "retry", code: "ERR_FORBIDDEN", retryAfterSeconds: 3600 }],
      [() => json(429, "ERR_TOO_MANY", { "Retry-After": "120" }), { kind: "retry", code: "ERR_TOO_MANY", retryAfterSeconds: 120 }],
      [() => json(503, "not a code fan@example.com"), { kind: "retry", code: "http_503", retryAfterSeconds: 3600 }],
      [() => new Response("<html>bad gateway</html>", { status: 502 }), { kind: "uncertain", code: "http_502" }],
      [() => json(500, "ERR_INTERNAL"), { kind: "uncertain", code: "ERR_INTERNAL" }],
      [() => new Response(null, { status: 302, headers: { Location: "https://evil.example/" } }), { kind: "retry", code: "redirect_refused", retryAfterSeconds: 3600 }],
      [() => Promise.reject(new DOMException("timed out", "TimeoutError")), { kind: "uncertain", code: "timeout" }],
      [() => Promise.reject(new TypeError(`fetch failed for ${TOKEN}`)), { kind: "uncertain", code: "network" }],
    ];
    for (const [answer, expected] of cases) {
      const { impl, calls } = fakeFetch(answer);
      const outcome = await sendHostingerMail(MESSAGE, TOKEN, impl);
      assert.deepEqual(outcome, expected);
      assert.equal(calls.length, 1, "one request, no automatic repeat");
      const printed = JSON.stringify(outcome);
      assert.equal(printed.includes(TOKEN), false);
      assert.equal(printed.includes("example.com"), false);
    }
  });
});

/** Stands in for the database: the same rules as reserve_presale_confirmation and complete_presale_confirmation. */
function fakeStore(entries: Record<number, { consent: boolean; unsubscribed?: boolean }>) {
  const rows = new Map<number, { status: string; attempts: number; nextAttemptAt: number | null; acceptedAt: number | null }>();
  let now = 0;
  return {
    rows,
    advance(seconds: number) {
      now += seconds;
    },
    async reserve(entryId: number) {
      const entry = entries[entryId];
      if (!entry) return "unknown_entry";
      if (entry.unsubscribed) return "unsubscribed";
      if (!entry.consent) return "no_consent";
      const row = rows.get(entryId);
      if (!row) {
        rows.set(entryId, { status: "sending", attempts: 1, nextAttemptAt: null, acceptedAt: null });
        return "reserved";
      }
      if (row.status === "retry" && row.attempts < 3 && row.nextAttemptAt !== null && row.nextAttemptAt <= now) {
        row.status = "sending";
        row.attempts += 1;
        row.nextAttemptAt = null;
        return "reserved";
      }
      return row.status === "retry" ? "retry_later" : row.status;
    },
    async complete(entryId: number, outcome: HostingerOutcome) {
      const row = rows.get(entryId);
      if (!row || row.status !== "sending") return;
      row.status = outcome.kind;
      if (outcome.kind === "accepted") row.acceptedAt = now;
      if (outcome.kind === "retry") row.nextAttemptAt = now + Math.min(Math.max(outcome.retryAfterSeconds, 900), 86400);
    },
  };
}

function setup(
  outcomes: HostingerOutcome[] = [{ kind: "accepted" }],
  entries: Record<number, { consent: boolean; unsubscribed?: boolean }> = { 1: { consent: true } },
  token: string | null = TOKEN,
) {
  const store = fakeStore(entries);
  const delivered: HostingerMessage[] = [];
  const logs: string[] = [];
  const deps: PresaleConfirmationDeps = {
    token: token ?? undefined,
    reserve: store.reserve,
    complete: store.complete,
    async render(data) {
      const element = React.createElement(template.component, data);
      return { subject: template.subject(data), html: await render(element), text: await render(element, { plainText: true }) };
    },
    async deliver(message) {
      delivered.push(message);
      return outcomes[Math.min(delivered.length, outcomes.length) - 1]!;
    },
    log: (code) => logs.push(code),
  };
  return { deps, store, delivered, logs };
}

const entry = { email: "fan@example.com", lang: "ru" as const, position: 137, entryId: 1 };

describe("presale confirmation send", () => {
  it("sends the ready template with the real number, in Russian and English", async () => {
    for (const lang of ["ru", "en"] as const) {
      const { deps, store, delivered } = setup();
      assert.deepEqual(await sendPresaleConfirmation({ ...entry, lang }, deps), { sent: true });
      assert.equal(delivered.length, 1);
      const message = delivered[0]!;
      assert.equal(message.to, "fan@example.com");
      assert.equal(message.subject, lang === "ru" ? "Ты в списке. Следи за таймером" : "You're on the list. Watch the timer");
      for (const part of [message.html, message.text]) {
        assert.ok(part.includes("137"));
        assert.ok(part.includes(lang === "ru" ? "PRE ORDER: отписка" : "PRE ORDER: unsubscribe"));
      }
      assert.ok(message.html.includes(presaleUnsubscribeMailto(lang).replace("&", "&amp;")));
      assert.equal(store.rows.get(1)?.status, "accepted");
      assert.equal(store.rows.get(1)?.acceptedAt, 0);
    }
  });

  it("without the mail token keeps the entry, reserves nothing and does not report success", async () => {
    const { deps, store, delivered, logs } = setup([{ kind: "accepted" }], { 1: { consent: true } }, null);
    assert.deepEqual(await sendPresaleConfirmation(entry, deps), { sent: false, reason: "not_configured" });
    assert.equal(delivered.length, 0);
    assert.equal(store.rows.size, 0);
    assert.deepEqual(logs, ["not_configured"]);
  });

  it("sends once for a repeat signup and for two signups at the same moment", async () => {
    const repeat = setup();
    await sendPresaleConfirmation(entry, repeat.deps);
    assert.deepEqual(await sendPresaleConfirmation(entry, repeat.deps), { sent: true });
    assert.equal(repeat.delivered.length, 1);

    const parallel = setup();
    const results = await Promise.all([
      sendPresaleConfirmation(entry, parallel.deps),
      sendPresaleConfirmation(entry, parallel.deps),
    ]);
    assert.equal(parallel.delivered.length, 1);
    assert.equal(results.filter((result) => result.sent).length, 1);
  });

  it("never resends after an unclear answer or a refused request", async () => {
    for (const outcome of [{ kind: "uncertain", code: "timeout" }, { kind: "failed", code: "ERR_VALIDATION_FAILED" }] as const) {
      const { deps, store, delivered } = setup([outcome]);
      assert.deepEqual(await sendPresaleConfirmation(entry, deps), { sent: false, reason: outcome.kind });
      store.advance(7 * 86400);
      assert.deepEqual(await sendPresaleConfirmation(entry, deps), { sent: false, reason: outcome.kind });
      assert.equal(delivered.length, 1);
    }
  });

  it("keeps one confirmation for the same email with different case, spaces and language", async () => {
    const { deps, delivered } = setup();
    const entries = new Map<string, { position: number; entryId: number }>();
    const queue = {
      async join(input: { email: string }) {
        // The live join function uses lower(trim(p_email)) and a unique artist/email index.
        const key = input.email.trim().toLowerCase();
        let saved = entries.get(key);
        if (!saved) {
          saved = { position: 137, entryId: 1 };
          entries.set(key, saved);
        }
        return saved;
      },
      sendConfirmation: (input: typeof entry) => sendPresaleConfirmation(input, deps),
    };
    for (const [email, lang] of [["fan@example.com", "ru"], ["  FAN@EXAMPLE.COM  ", "en"], ["fan@example.com", "ru"]]) {
      const response = await handlePresaleSignup(new Request("https://cosmic-x-vibes.lovable.app/api/presale-queue", {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: "https://xxxsoundxxx.com" },
        body: JSON.stringify({ artist: "rocket-lildrughill", email, lang, consent: true }),
      }), queue);
      assert.equal(response.status, 200);
      assert.deepEqual(await response.json(), { position: 137, email: "sent" });
    }
    assert.equal(entries.size, 1);
    assert.equal(delivered.length, 1);
  });

  it("retries a refusal only after the waiting time, and three times at most", async () => {
    const limited: HostingerOutcome = { kind: "retry", code: "ERR_TOO_MANY", retryAfterSeconds: 60 };
    const { deps, store, delivered } = setup([limited]);
    assert.deepEqual(await sendPresaleConfirmation(entry, deps), { sent: false, reason: "retry" });
    store.advance(899);
    assert.deepEqual(await sendPresaleConfirmation(entry, deps), { sent: false, reason: "retry_later" });
    assert.equal(delivered.length, 1, "a short Retry-After still waits 15 minutes");
    store.advance(1);
    await sendPresaleConfirmation(entry, deps);
    store.advance(900);
    await sendPresaleConfirmation(entry, deps);
    store.advance(86400);
    assert.deepEqual(await sendPresaleConfirmation(entry, deps), { sent: false, reason: "retry_later" });
    assert.equal(delivered.length, 3);
  });

  it("sends nothing to an unsubscribed address or an entry without consent", async () => {
    const unsubscribed = setup(undefined, { 1: { consent: true, unsubscribed: true } });
    assert.deepEqual(await sendPresaleConfirmation(entry, unsubscribed.deps), { sent: false, reason: "recipient_suppressed" });
    const noConsent = setup(undefined, { 1: { consent: false } });
    assert.deepEqual(await sendPresaleConfirmation(entry, noConsent.deps), { sent: false, reason: "no_consent" });
    assert.equal(unsubscribed.delivered.length + noConsent.delivered.length, 0);
  });

  it("keeps the queue number in the signup answer when the email is not sent, and never logs the address", async () => {
    const { deps, delivered, logs } = setup([{ kind: "uncertain", code: "timeout" }]);
    const signup = (body: unknown) =>
      new Request("https://cosmic-x-vibes.lovable.app/api/presale-queue", {
        method: "POST",
        headers: { "Content-Type": "application/json", Origin: "https://xxxsoundxxx.com" },
        body: JSON.stringify(body),
      });
    const queue = {
      join: async () => ({ position: 137, entryId: 1 }),
      sendConfirmation: (input: typeof entry) => sendPresaleConfirmation(input, deps),
    };
    const valid = { artist: "rocket-lildrughill", email: "fan@example.com", lang: "en", consent: true };

    const refused = await handlePresaleSignup(signup({ ...valid, consent: false }), queue);
    assert.equal(refused.status, 400);
    assert.equal(delivered.length, 0);

    const saved = await handlePresaleSignup(signup(valid), queue);
    assert.deepEqual(await saved.json(), { position: 137, email: "failed" });
    assert.equal(delivered.length, 1);
    assert.equal(logs.join(" ").includes("example.com"), false);
  });
});
