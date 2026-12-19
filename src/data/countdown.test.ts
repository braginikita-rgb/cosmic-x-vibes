import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { timeLeft } from "../lib/countdown";
import { artistById } from "./shows";

describe("ticket sale countdown", () => {
  test("Rocket sale countdown reaches zero December 21 at 18:00 Frankfurt time regardless of clock timezone", () => {
    const target = artistById("rocket-lildrughill")?.saleStartsAt;
    assert.ok(target);
    assert.deepEqual(timeLeft(target, new Date("2026-12-21T17:59:59+01:00")), {
      days: 0, hours: 0, minutes: 0, seconds: 1, done: false,
    });
    assert.deepEqual(timeLeft(target, new Date("2026-12-21T18:00:00+01:00")), {
      days: 0, hours: 0, minutes: 0, seconds: 0, done: true,
    });
  });
  test("splits the remaining time into days, hours, minutes and seconds", () => {
    const left = timeLeft("2026-12-20T11:00:00Z", new Date("2026-12-18T08:58:55Z"));
    assert.deepEqual(left, { days: 2, hours: 2, minutes: 1, seconds: 5, done: false });
  });
  test("is done and at zero once sales have started", () => {
    const left = timeLeft("2026-12-20T11:00:00Z", new Date("2026-12-20T11:00:01Z"));
    assert.deepEqual(left, { days: 0, hours: 0, minutes: 0, seconds: 0, done: true });
  });
});
