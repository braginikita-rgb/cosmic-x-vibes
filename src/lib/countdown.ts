export type TimeLeft = { days: number; hours: number; minutes: number; seconds: number; done: boolean };

/** Time remaining until `target`; never negative, `done` once the moment has come. */
export function timeLeft(target: string | Date, now: Date): TimeLeft {
  const ms = new Date(target).getTime() - now.getTime();
  if (!(ms > 0)) return { days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  const s = Math.floor(ms / 1000);
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    minutes: Math.floor((s % 3600) / 60),
    seconds: s % 60,
    done: false,
  };
}
