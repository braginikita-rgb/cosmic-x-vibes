// Server-only: sends one message from the xXx Sound mailbox through the Hostinger Mail API.
// Request shape follows the official specification (POST /api/v1/mailboxes/{mailboxResourceId}/send, 204 on acceptance).

const API_ORIGIN = "https://api.mail.hostinger.com";
/** Public resource ID of the info@xxxsoundxxx.com mailbox; not a secret. */
const MAILBOX_RESOURCE_ID = "AC851262bc112a7380b9166806775e";
const SENDER_NAME = "xXx Sound";
const TIMEOUT_MS = 10_000;
const HOUR = 3600;

export interface HostingerMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
}

/**
 * How the provider answered. Codes are short fixed strings: they never hold the token or an address.
 * - accepted: the provider took the message for delivery.
 * - retry: the provider refused before taking it; a later attempt is safe after the waiting time.
 * - failed: the request itself is wrong; repeating it would fail the same way.
 * - uncertain: no clear answer, so the message may or may not have left; never resent automatically.
 */
export type HostingerOutcome =
  | { kind: "accepted" }
  | { kind: "retry"; code: string; retryAfterSeconds: number }
  | { kind: "failed"; code: string }
  | { kind: "uncertain"; code: string };

async function errorCode(response: Response): Promise<string> {
  try {
    const body: unknown = await response.json();
    if (typeof body === "object" && body !== null && "code" in body && typeof body.code === "string") {
      if (/^ERR_[A-Z0-9_]{1,50}$/.test(body.code)) return body.code;
    }
  } catch {
    // An unreadable error body changes nothing: the status code is enough.
  }
  return `http_${response.status}`;
}

function retryAfter(response: Response, fallback: number): number {
  const seconds = Number(response.headers.get("Retry-After"));
  return Number.isFinite(seconds) && seconds > 0 ? Math.ceil(seconds) : fallback;
}

/** Sends the message and classifies the answer. Never throws and never follows a redirect. */
export async function sendHostingerMail(
  message: HostingerMessage,
  token: string,
  fetchImpl: typeof fetch = fetch,
): Promise<HostingerOutcome> {
  let response: Response;
  try {
    response = await fetchImpl(`${API_ORIGIN}/api/v1/mailboxes/${MAILBOX_RESOURCE_ID}/send`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        to: [message.to],
        displayName: SENDER_NAME,
        subject: message.subject,
        html: message.html,
        text: message.text,
      }),
      // A redirect is returned as it is, never followed: the token must not travel to another address.
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const name = error instanceof Error ? error.name : "";
    return { kind: "uncertain", code: name === "TimeoutError" || name === "AbortError" ? "timeout" : "network" };
  }

  const { status } = response;
  if (status >= 200 && status < 300) return { kind: "accepted" };
  if (status >= 300 && status < 400 || status === 0) return { kind: "retry", code: "redirect_refused", retryAfterSeconds: HOUR };

  const code = await errorCode(response);
  if (status === 429) return { kind: "retry", code, retryAfterSeconds: retryAfter(response, HOUR) };
  // A wrong or unauthorized token is a setup problem: nothing left, and it is worth one more try once fixed.
  if (status === 401 || status === 403) return { kind: "retry", code, retryAfterSeconds: HOUR };
  if (status === 408 || status === 425) return { kind: "retry", code, retryAfterSeconds: HOUR };
  if (status >= 400 && status < 500) return { kind: "failed", code };
  // 503 says the service did not take the request; any other server error leaves it unknown.
  if (status === 503) return { kind: "retry", code, retryAfterSeconds: retryAfter(response, HOUR) };
  return { kind: "uncertain", code };
}
