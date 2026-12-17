import { z } from "zod";

/** Version of the consent wording shown next to the PRE ORDER checkbox; change it whenever that wording changes. */
export const PRESALE_CONSENT_VERSION = "2026-12-17";

export const presaleQueueSchema = z.object({
  artist: z.literal("rocket-lildrughill"),
  email: z.string().trim().email().max(254),
  lang: z.enum(["ru", "en"]),
  consent: z.literal(true),
});

const PRESALE_CONTACT = "info@xxxsoundxxx.com";

/** Opens a ready email asking to stop PRE ORDER emails; the request is handled by a person, not automatically. */
export function presaleUnsubscribeMailto(lang: "ru" | "en"): string {
  const subject = lang === "ru" ? "PRE ORDER: отписка" : "PRE ORDER: unsubscribe";
  return `mailto:${PRESALE_CONTACT}?subject=${encodeURIComponent(subject)}`;
}

export type PresaleQueueInput = z.infer<typeof presaleQueueSchema>;

/** How the confirmation email went; the signup itself is already saved whichever it is. */
export type PresaleEmailStatus = "sent" | "suppressed" | "failed";

export type PresaleSendResult = { sent: true } | { sent: false; reason: string };

export interface PresaleQueueDeps {
  join(input: {
    artist: PresaleQueueInput["artist"];
    email: string;
    lang: PresaleQueueInput["lang"];
    consentVersion: string;
  }): Promise<{ position: number; entryId: number }>;
  sendConfirmation(input: {
    email: string;
    lang: PresaleQueueInput["lang"];
    position: number;
    entryId: number;
  }): Promise<PresaleSendResult>;
  /** Receives a fixed event name and the failure itself; must never log an email address. */
  onError?(event: "queue_failed" | "email_failed", error: unknown): void;
}

const SITE_HOSTS = new Set([
  "xxxsoundxxx.com",
  "www.xxxsoundxxx.com",
  "cosmic-x-vibes.lovable.app",
  "preview--cosmic-x-vibes.lovable.app",
]);
const PROJECT_PREVIEW_HOST =
  /^[a-z0-9-]*d9bb9a6e-bbc3-4a98-b93f-8608efc2f5fa[a-z0-9-]*\.(lovable\.app|lovableproject\.com)$/;

/** The site on its own domain, the published Lovable address, this project's previews and local development. */
export function isAllowedOrigin(origin: string, requestUrl?: string): boolean {
  let url: URL;
  try {
    url = new URL(origin);
  } catch {
    return false;
  }
  if (requestUrl !== undefined && url.origin === new URL(requestUrl).origin) return true;
  if (url.hostname === "localhost" || url.hostname === "127.0.0.1") return true;
  if (url.protocol !== "https:") return false;
  return SITE_HOSTS.has(url.hostname) || PROJECT_PREVIEW_HOST.test(url.hostname);
}

function corsHeaders(origin: string | null): Record<string, string> {
  return {
    ...(origin ? { "Access-Control-Allow-Origin": origin } : {}),
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    "Cache-Control": "no-store",
    Vary: "Origin",
  };
}

/** Handles a PRE ORDER signup: consent is required, the place is saved first, then the confirmation email is tried. */
export async function handlePresaleSignup(request: Request, deps: PresaleQueueDeps): Promise<Response> {
  const origin = request.headers.get("Origin");
  if (origin !== null && !isAllowedOrigin(origin, request.url)) {
    return Response.json({ error: "origin_not_allowed" }, { status: 403, headers: corsHeaders(null) });
  }
  const headers = corsHeaders(origin);

  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });

  const body: unknown = await request.json().catch(() => null);
  const parsed = presaleQueueSchema.safeParse(body);
  if (!parsed.success) {
    const consentMissing = parsed.error.issues.some((issue) => issue.path[0] === "consent");
    return Response.json(
      { error: consentMissing ? "consent_required" : "invalid_signup" },
      { status: 400, headers },
    );
  }
  const { artist, email, lang } = parsed.data;

  let entry: { position: number; entryId: number };
  try {
    entry = await deps.join({ artist, email, lang, consentVersion: PRESALE_CONSENT_VERSION });
  } catch (error) {
    deps.onError?.("queue_failed", error);
    return Response.json({ error: "queue_unavailable" }, { status: 502, headers });
  }

  let emailStatus: PresaleEmailStatus = "failed";
  try {
    const result = await deps.sendConfirmation({ email, lang, ...entry });
    if (result.sent) emailStatus = "sent";
    else if (result.reason === "recipient_suppressed") emailStatus = "suppressed";
  } catch (error) {
    deps.onError?.("email_failed", error);
  }

  return Response.json({ position: entry.position, email: emailStatus }, { headers });
}

export const presaleQueueResponseSchema = z.object({
  position: z.number().int(),
  email: z.enum(["sent", "suppressed", "failed"]),
});
