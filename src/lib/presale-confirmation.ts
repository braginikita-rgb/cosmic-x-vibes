import type { HostingerMessage, HostingerOutcome } from "./hostinger-mail.server";
import type { PresaleSendResult } from "./presale-queue";

export interface PresaleConfirmationDeps {
  /** The mail token, or undefined when it is not set. */
  token: string | undefined;
  /** Atomically reserves the one send of this entry; only the answer "reserved" allows sending. */
  reserve(entryId: number): Promise<string>;
  /** Records how the reserved send ended. */
  complete(entryId: number, outcome: HostingerOutcome): Promise<void>;
  render(input: { lang: "ru" | "en"; position: number }): Promise<Omit<HostingerMessage, "to">>;
  deliver(message: HostingerMessage, token: string): Promise<HostingerOutcome>;
  /** Receives a short fixed code; must never be given an email address or the token. */
  log?(code: string): void;
}

/**
 * Sends the PRE ORDER confirmation at most once per queue entry.
 * Reports "sent" only when the provider accepted the message, now or on an earlier signup.
 */
export async function sendPresaleConfirmation(
  input: { email: string; lang: "ru" | "en"; position: number; entryId: number },
  deps: PresaleConfirmationDeps,
): Promise<PresaleSendResult> {
  if (!deps.token) {
    deps.log?.("not_configured");
    return { sent: false, reason: "not_configured" };
  }

  // Rendered before the reservation, so a template failure does not use up the entry's one send.
  const content = await deps.render({ lang: input.lang, position: input.position });

  const reservation = await deps.reserve(input.entryId);
  if (reservation === "accepted") return { sent: true };
  if (reservation === "unsubscribed") return { sent: false, reason: "recipient_suppressed" };
  if (reservation !== "reserved") {
    deps.log?.(`not_reserved_${reservation}`);
    return { sent: false, reason: reservation };
  }

  let outcome: HostingerOutcome;
  try {
    outcome = await deps.deliver({ to: input.email, ...content }, deps.token);
  } catch {
    outcome = { kind: "uncertain", code: "exception" };
  }

  try {
    await deps.complete(input.entryId, outcome);
  } catch {
    // The row stays reserved, which blocks any second send: the safe side.
    deps.log?.("complete_failed");
  }

  if (outcome.kind === "accepted") return { sent: true };
  deps.log?.(`${outcome.kind}_${outcome.code}`);
  return { sent: false, reason: outcome.kind };
}
