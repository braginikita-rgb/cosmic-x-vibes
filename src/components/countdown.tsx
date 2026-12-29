import { useEffect, useState } from "react";
import { timeLeft, type TimeLeft } from "@/lib/countdown";
import { useI18n } from "@/lib/i18n";

/** Counts down to the ticket sale start. Renders dashes until the browser clock is read. */
export function Countdown({
  target,
  large = false,
  showDoneLabel = true,
}: {
  target: string;
  large?: boolean;
  showDoneLabel?: boolean;
}) {
  const { lang } = useI18n();
  const [left, setLeft] = useState<TimeLeft | null>(null);

  useEffect(() => {
    const tick = () => setLeft(timeLeft(target, new Date()));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [target]);

  const ru = lang === "ru";
  if (left?.done) {
    if (!showDoneLabel) return null;
    return (
      <p className="font-mono text-sm font-bold uppercase tracking-[0.25em] text-accent">
        {ru ? "Билеты в продаже" : "Tickets on sale"}
      </p>
    );
  }
  const units: [number | undefined, string][] = [
    [left?.days, ru ? "дней" : "days"],
    [left?.hours, ru ? "часов" : "hours"],
    [left?.minutes, ru ? "минут" : "min"],
    [left?.seconds, ru ? "секунд" : "sec"],
  ];
  return (
    <div>
      <p className={`font-mono font-bold uppercase tracking-[0.25em] text-accent ${large ? "text-xl sm:text-2xl" : "text-[10px]"}`}>
        STAY TUNED
      </p>
      <div role="timer" className={`mt-2 flex ${large ? "gap-4 sm:gap-7" : "gap-4"}`}>
        {units.map(([value, label]) => (
          <div key={label}>
            <span className={`block font-display tabular-nums leading-none ${large ? "text-5xl sm:text-7xl" : "text-3xl"}`}>
              {value === undefined ? "--" : String(value).padStart(2, "0")}
            </span>
            <span className="mt-1 block font-mono text-[10px] uppercase tracking-[0.2em] opacity-60">{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
