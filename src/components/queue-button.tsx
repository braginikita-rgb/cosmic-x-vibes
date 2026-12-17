import { useId, useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { ArtistId } from "@/data/shows";
import { useI18n } from "@/lib/i18n";
import { presaleQueueResponseSchema, presaleUnsubscribeMailto, type PresaleEmailStatus } from "@/lib/presale-queue";

const CONTACT = "info@xxxsoundxxx.com";

const COPY = {
  ru: {
    intro: "Оставь email, чтобы получить номер в очереди и узнать о старте продаж. Запись бесплатна и не бронирует билет.",
    consent:
      "Я согласен(на) получить от xXx Sound (GI Invest GmbH) письмо с подтверждением участия и одно уведомление о старте именно этих продаж.",
    withdraw: "Согласие можно отозвать в любой момент: напиши письмо с темой «PRE ORDER: отписка» на",
    manual: "Запросы обрабатываем вручную.",
    privacy: "Политика конфиденциальности",
    submit: "Встать в очередь",
    busy: "Записываем…",
    consentRequired: "Отметь согласие, чтобы встать в очередь.",
    failed: "Не получилось записать. Проверь email и попробуй ещё раз.",
    doneTitle: "Заявка принята",
    numberLabel: "Твой номер в очереди",
    numberPrefix: "№",
    emailLabel: "Письмо с подтверждением",
    email: {
      sent: (email: string) => `Отправлено на ${email}. Если письма нет, проверь папку «Спам».`,
      suppressed: () => "Не отправлено: для этого адреса письма отключены по запросу об отписке. Заявка сохранена — запомни номер.",
      failed: () => "Отправка не подтверждена: письмо могло не уйти. Заявка сохранена — запомни номер.",
    },
    note: "Запись в очередь не бронирует билет.",
  },
  en: {
    intro: "Leave your email to get your queue number and hear when sales start. Joining is free and does not reserve a ticket.",
    consent:
      "I agree to receive from xXx Sound (GI Invest GmbH) an email confirming my place and one notification about the start of these particular sales.",
    withdraw: "You can withdraw consent at any time: email us with the subject “PRE ORDER: unsubscribe” at",
    manual: "We handle these requests by hand.",
    privacy: "Privacy Policy",
    submit: "Join the queue",
    busy: "Joining…",
    consentRequired: "Tick the consent box to join the queue.",
    failed: "Could not add you. Check the email and try again.",
    doneTitle: "Request received",
    numberLabel: "Your queue number",
    numberPrefix: "No.",
    emailLabel: "Confirmation email",
    email: {
      sent: (email: string) => `Sent to ${email}. If it is not there, check your spam folder.`,
      suppressed: () => "Not sent: emails to this address were switched off after an unsubscribe request. Your request is saved — keep your number.",
      failed: () => "Sending is not confirmed: the email may not have left. Your request is saved — keep your number.",
    },
    note: "Joining the queue does not reserve a ticket.",
  },
} as const;

/** Button shown before sales open: takes an email with consent and puts the visitor in the presale queue. */
export function QueueButton({
  artist,
  className = "",
  small = false,
  label,
}: {
  artist: ArtistId;
  className?: string;
  small?: boolean;
  label?: string;
}) {
  const { lang } = useI18n();
  const ru = lang === "ru";
  const t = COPY[ru ? "ru" : "en"];
  const consentHelpId = useId();
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"consent" | "failed" | null>(null);
  const [result, setResult] = useState<{ position: number; email: PresaleEmailStatus } | null>(null);

  async function join(event: FormEvent) {
    event.preventDefault();
    if (!consent) {
      setError("consent");
      return;
    }
    setBusy(true);
    setError(null);

    try {
      // The static copy on the site's own domain has no server, so it posts to the published Lovable address.
      const hostname = window.location.hostname;
      const sameServer =
        hostname === "localhost" || hostname.endsWith(".lovable.app") || hostname.endsWith(".lovableproject.com");
      const endpoint = sameServer
        ? "/api/presale-queue"
        : "https://cosmic-x-vibes.lovable.app/api/presale-queue";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ artist, email, lang, consent: true }),
      });
      if (!response.ok) throw new Error("Queue request failed");
      setResult(presaleQueueResponseSchema.parse(await response.json()));
    } catch {
      setError("failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          className={`bg-accent text-center font-mono font-bold uppercase text-accent-foreground transition-opacity hover:opacity-90 ${
            small ? "px-5 py-2 text-[10px] tracking-[0.22em]" : "px-8 py-4 text-xs tracking-[0.28em]"
          } ${className}`}
        >
          {label ?? (small ? (ru ? "Купить" : "Buy") : ru ? "Купить билеты" : "Buy tickets")}
        </button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md gap-0 overflow-y-auto rounded-none border-background/25 bg-stage p-6 text-background sm:rounded-none">
        {result === null ? (
          <>
            <DialogHeader className="text-left">
              <DialogTitle className="font-mono text-xl font-bold uppercase tracking-[0.2em]">PRE ORDER</DialogTitle>
              <DialogDescription className="pt-2 text-sm leading-6 text-background/80">{t.intro}</DialogDescription>
            </DialogHeader>
            <form onSubmit={join} className="mt-5 grid gap-4">
              <label className="grid gap-2 font-mono text-[10px] font-bold uppercase tracking-[0.22em]">
                Email
                <input
                  type="email"
                  required
                  maxLength={254}
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="border border-background/50 bg-transparent px-4 py-3 font-sans text-base font-normal normal-case tracking-normal text-background outline-hidden placeholder:text-background/40 focus:border-accent"
                />
              </label>
              <label className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 text-sm leading-5">
                <input
                  type="checkbox"
                  required
                  checked={consent}
                  onChange={(e) => {
                    setConsent(e.target.checked);
                    if (e.target.checked && error === "consent") setError(null);
                  }}
                  aria-describedby={consentHelpId}
                  className="mt-0.5 size-5 shrink-0 accent-accent"
                />
                <span>{t.consent}</span>
              </label>
              <p id={consentHelpId} className="text-xs leading-5 text-background/70">
                {t.withdraw}{" "}
                <a href={presaleUnsubscribeMailto(ru ? "ru" : "en")} className="underline underline-offset-2 hover:text-background">
                  {CONTACT}
                </a>
                . {t.manual}{" "}
                <Link
                  to="/privacy-policy"
                  target="_blank"
                  rel="noopener"
                  className="underline underline-offset-2 hover:text-background"
                >
                  {t.privacy}
                </Link>
              </p>
              {error && (
                <p role="alert" className="text-sm text-background">
                  <span aria-hidden="true" className="mr-2 font-bold text-accent">!</span>
                  {error === "consent" ? t.consentRequired : t.failed}
                </p>
              )}
              <button
                type="submit"
                disabled={busy}
                className="bg-accent px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.28em] text-accent-foreground disabled:opacity-60"
              >
                {busy ? t.busy : t.submit}
              </button>
            </form>
          </>
        ) : (
          <div className="text-center">
            <DialogHeader>
              <DialogTitle className="text-center font-mono text-xl font-bold uppercase tracking-[0.2em]">
                {t.doneTitle}
              </DialogTitle>
              <DialogDescription className="pt-3 text-center font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-background/80">
                {t.numberLabel}
              </DialogDescription>
            </DialogHeader>
            <p className="mt-3 font-display text-6xl text-accent">
              <span className="sr-only">{t.numberPrefix} </span>
              <span data-testid="queue-position">{result.position}</span>
            </p>
            <div role="status" data-testid="queue-email-status" data-status={result.email} className="mt-6 border-t border-background/25 pt-4 text-left">
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.25em] text-background/70">{t.emailLabel}</p>
              <p className="mt-2 text-sm leading-6">{t.email[result.email](email)}</p>
            </div>
            <p className="mt-4 text-left text-xs text-background/70">{t.note}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
