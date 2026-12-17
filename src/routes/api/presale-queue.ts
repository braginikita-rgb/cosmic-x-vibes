import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { presaleQueueSchema } from "@/lib/presale-queue";
import { sendTemplateEmail } from "@/lib/email-templates/send-email";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store",
};

export const Route = createFileRoute("/api/presale-queue")({
  server: {
    handlers: {
      OPTIONS: async () => new Response(null, { status: 204, headers: corsHeaders }),
      POST: async ({ request }) => {
        const body: unknown = await request.json().catch(() => null);
        const parsed = presaleQueueSchema.safeParse(body);
        if (!parsed.success) {
          return Response.json({ error: "Invalid signup" }, { status: 400, headers: corsHeaders });
        }

        const { artist, email, lang } = parsed.data;
        const supabaseUrl = process.env["SUPABASE_URL"];
        const supabaseKey = process.env["SUPABASE_PUBLISHABLE_KEY"];
        if (!supabaseUrl || !supabaseKey) {
          return Response.json({ error: "Queue unavailable" }, { status: 503, headers: corsHeaders });
        }

        const supabase = createClient<Database>(supabaseUrl, supabaseKey, {
          auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
          global: {
            fetch: (input, init) => {
              const headers = new Headers(init?.headers);
              if (supabaseKey.startsWith("sb_") && headers.get("Authorization") === `Bearer ${supabaseKey}`) {
                headers.delete("Authorization");
              }
              headers.set("apikey", supabaseKey);
              return fetch(input, { ...init, headers });
            },
          },
        });

        const { data: position, error } = await supabase.rpc("join_presale_queue", {
          p_artist: artist,
          p_email: email,
          p_lang: lang,
        });

        if (error || typeof position !== "number") {
          console.error("Presale queue signup failed", error?.message ?? "Invalid queue response");
          return Response.json({ error: "Could not join queue" }, { status: 502, headers: corsHeaders });
        }

        let emailSent = false;
        try {
          const result = await sendTemplateEmail("presale-queue-confirmation", email, {
            templateData: { lang, position, artistName: "ROCKET × LILDRUGHILL" },
            idempotencyKey: `presale-queue-confirmation-${artist}-${position}`,
          });
          emailSent = result.sent;
        } catch (emailError) {
          console.error(
            "Presale confirmation email failed",
            emailError instanceof Error ? emailError.message : "Unknown email error",
          );
        }

        return Response.json({ position, emailSent }, { headers: corsHeaders });
      },
    },
  },
});
