import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { timeLeft } from "../lib/countdown";

describe("ticket sale countdown", () => {
  test("splits the remaining time into days, hours, minutes and seconds", () => {
    const left = timeLeft("2026-12-20T11:00:00Z", new Date("2026-12-18T08:58:55Z"));
    assert.deepEqual(left, { days: 2, hours: 2, minutes: 1, seconds: 5, done: false });
  });
  test("is done and at zero once sales have started", () => {
    const left = timeLeft("2026-12-20T11:00:00Z", new Date("2026-12-20T11:00:01Z"));
    assert.deepEqual(left, { days: 0, hours: 0, minutes: 0, seconds: 0, done: true });
  });
});
