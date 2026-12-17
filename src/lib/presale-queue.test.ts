import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { presaleQueueSchema } from "./presale-queue";

describe("presale queue signup", () => {
  it("accepts an email signup in either site language", () => {
    assert.deepEqual(
      presaleQueueSchema.parse({
        artist: "rocket-lildrughill",
        email: "  fan@example.com ",
        lang: "ru",
      }),
      { artist: "rocket-lildrughill", email: "fan@example.com", lang: "ru" },
    );

    assert.equal(
      presaleQueueSchema.safeParse({
        artist: "rocket-lildrughill",
        email: "fan@example.com",
        lang: "en",
      }).success,
      true,
    );
  });

  it("rejects invalid emails and unsupported artists", () => {
    assert.equal(
      presaleQueueSchema.safeParse({
        artist: "rocket-lildrughill",
        email: "not-an-email",
        lang: "ru",
      }).success,
      false,
    );
    assert.equal(
      presaleQueueSchema.safeParse({
        artist: "the-limba",
        email: "fan@example.com",
        lang: "ru",
      }).success,
      false,
    );
  });
});
