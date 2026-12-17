import { z } from "zod";
import { sendTemplateEmail } from "@/lib/email-templates/send-email";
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

export const presaleQueueDeps: PresaleQueueDeps = {
  // Saved with the server-only key through a function the browser cannot call, so consent cannot be skipped.
  async join({ artist, email, lang, consentVersion }) {
    const url = process.env["SUPABASE_URL"];
    const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
    if (!url || !key) throw Object.assign(new Error("Queue is not configured"), { code: "not_configured" });

    const response = await fetch(`${url}/rest/v1/rpc/join_presale_queue_consented`, {
      method: "POST",
      headers: {
        apikey: key,
        "Content-Type": "application/json",
        ...(key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` }),
      },
      body: JSON.stringify({
        p_artist: artist,
        p_email: email,
        p_lang: lang,
        p_consent_version: consentVersion,
      }),
    });
    if (!response.ok) {
      throw Object.assign(new Error("Queue request failed"), { code: `database_${response.status}` });
    }
    const row = rowsSchema.parse(await response.json())[0];
    if (!row) throw Object.assign(new Error("Queue returned no entry"), { code: "database_empty" });
    return { position: row.queue_position, entryId: row.entry_id };
  },

  sendConfirmation({ email, lang, position, entryId }) {
    return sendTemplateEmail("presale-queue-confirmation", email, {
      templateData: { lang, position },
      // One email per queue entry: a repeat signup with the same address does not send a second one.
      idempotencyKey: `presale-queue-confirmation-${entryId}`,
      replyTo: "info@xxxsoundxxx.com",
    });
  },

  onError(event, error) {
    console.error(`Presale ${event}: ${failureCode(error)}`);
  },
};
