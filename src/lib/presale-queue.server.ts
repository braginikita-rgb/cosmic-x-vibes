import { z } from "zod";
import * as React from "react";
import { render } from "@react-email/render";
import { template } from "@/lib/email-templates/presale-queue-confirmation";
import { sendHostingerMail } from "@/lib/hostinger-mail.server";
import { sendPresaleConfirmation } from "@/lib/presale-confirmation";
import type { PresaleQueueDeps } from "@/lib/presale-queue";

const rowsSchema = z
  .array(z.object({ queue_position: z.number().int(), entry_id: z.number().int() }))
  .length(1);

/** A short machine code for the log. The message is left out: it can carry the visitor's email address. */
function failureCode(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    if ("code" in error && typeof error.code === "string") return error.code;
    if ("status" in error && typeof error.status === "number") return `status_${error.status}`;
    if (error instanceof Error) return error.name;
  }
  return "unknown";
}

/** Calls a database function with the server-only key; the browser has no access to any of them. */
async function rpc(name: string, args: Record<string, unknown>): Promise<unknown> {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) throw Object.assign(new Error("Queue is not configured"), { code: "not_configured" });

  const response = await fetch(`${url}/rest/v1/rpc/${name}`, {
    method: "POST",
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }),
    },
    body: JSON.stringify(args),
  });
  if (!response.ok) {
    throw Object.assign(new Error("Queue request failed"), { code: `database_${response.status}` });
  }
  return response.json();
}

export const presaleQueueDeps: PresaleQueueDeps = {
  // Saved through a function the browser cannot call, so consent cannot be skipped.
  async join({ artist, email, lang, consentVersion }) {
    const rows = await rpc("join_presale_queue_consented", {
      p_artist: artist,
      p_email: email,
      p_lang: lang,
      p_consent_version: consentVersion,
    });
    const row = rowsSchema.parse(rows)[0];
    if (!row) throw Object.assign(new Error("Queue returned no entry"), { code: "database_empty" });
    return { position: row.queue_position, entryId: row.entry_id };
  },

  // Sent from the xXx Sound mailbox, once per queue entry: the database reserves the send before it leaves.
  sendConfirmation(input) {
    return sendPresaleConfirmation(input, {
      token: process.env["HOSTINGER_MAIL_TOKEN"] || undefined,
      async reserve(entryId) {
        return z.string().parse(await rpc("reserve_presale_confirmation", { p_entry_id: entryId }));
      },
      async complete(entryId, outcome) {
        await rpc("complete_presale_confirmation", {
          p_entry_id: entryId,
          p_outcome: outcome.kind,
          p_error_code: outcome.kind === "accepted" ? null : outcome.code,
          p_retry_after_seconds: outcome.kind === "retry" ? outcome.retryAfterSeconds : null,
        });
      },
      async render(data) {
        const element = React.createElement(template.component, data);
        return {
          subject: template.subject(data),
          html: await render(element),
          text: await render(element, { plainText: true }),
        };
      },
      deliver: sendHostingerMail,
      log(code) {
        console.error(`Presale email_not_sent: ${code}`);
      },
    });
  },

  onError(event, error) {
    console.error(`Presale ${event}: ${failureCode(error)}`);
  },
};
