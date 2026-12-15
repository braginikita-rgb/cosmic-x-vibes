import { useState, type FormEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import type { ArtistId } from "@/data/shows";
import { useI18n } from "@/lib/i18n";

/** "Buy" button shown before sales open: takes an email and puts the visitor in the presale queue. */
export function QueueButton({
  artist,
  artistName,
  className = "",
  small = false,
}: {
  artist: ArtistId;
  artistName: string;
  className?: string;
  small?: boolean;
}) {
  const { lang } = useI18n();
  const ru = lang === "ru";
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [position, setPosition] = useState<number | null>(null);

  async function join(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError(false);
    const { data, error: failed } = await supabase.rpc("join_presale_queue", {
      p_artist: artist,
      p_email: email,
      p_lang: lang,
    });
    setBusy(false);
    if (failed || typeof data !== "number") setError(true);
    else setPosition(data);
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
          {small ? (ru ? "Купить" : "Buy") : ru ? "Купить билеты" : "Buy tickets"}
        </button>
      </DialogTrigger>
      <DialogContent className="rounded-none">
        {position === null ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-2xl">{ru ? "Очередь за билетами" : "Ticket queue"}</DialogTitle>
              <DialogDescription>
                {ru
                  ? `Продажи ${artistName} ещё не открыты. Оставьте email — мы займём вам место в очереди и напишем, когда билеты появятся.`
                  : `${artistName} tickets are not on sale yet. Leave your email to take a place in the queue — we will write when tickets are out.`}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={join} className="mt-2 grid gap-3">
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
                  className="border border-foreground bg-background px-4 py-3 font-sans text-base font-normal normal-case tracking-normal outline-hidden focus:border-accent"
                />
              </label>
              {error && (
                <p role="alert" className="text-sm text-accent">
                  {ru ? "Не получилось записать. Проверьте email и попробуйте ещё раз." : "Could not add you. Check the email and try again."}
                </p>
              )}
              <button
                type="submit"
                disabled={busy}
                className="bg-accent px-8 py-4 font-mono text-xs font-bold uppercase tracking-[0.28em] text-accent-foreground disabled:opacity-60"
              >
                {busy ? (ru ? "Записываем…" : "Joining…") : ru ? "Встать в очередь" : "Join the queue"}
              </button>
            </form>
          </>
        ) : (
          <div className="py-4 text-center">
            <DialogHeader>
              <DialogTitle className="text-center text-2xl">{ru ? "Вы в очереди" : "You are in the queue"}</DialogTitle>
              <DialogDescription className="text-center">{ru ? "Ваш номер" : "Your number"}</DialogDescription>
            </DialogHeader>
            <p data-testid="queue-position" className="mt-4 font-display text-7xl text-accent">{position}</p>
            <p className="mt-4 text-sm text-muted-foreground">
              {ru
                ? `Мы напишем на ${email}, когда откроются продажи ${artistName}.`
                : `We will email ${email} when ${artistName} tickets go on sale.`}
            </p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
