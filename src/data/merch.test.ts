import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { instasamkaProducts, presaleProducts, MERCH_COMPOSITION } from "./merch";

describe("Merch composition rule", () => {
  test("every The Limba item shows 80% cotton", () => {
    for (const product of presaleProducts) {
      assert.equal(product.composition.ru, "80% хлопок");
      assert.equal(product.composition.en, "80% cotton");
    }
  });

  test("every INSTASAMKA item shows 80% cotton", () => {
    for (const product of instasamkaProducts) {
      assert.equal(product.composition.ru, "80% хлопок");
      assert.equal(product.composition.en, "80% cotton");
    }
  });

  test("the shared composition label is 80% cotton", () => {
    assert.equal(MERCH_COMPOSITION.ru, "80% хлопок");
  });
});

describe("INSTASAMKA merch prices", () => {
  test("tee has a price", () => {
    assert.equal(instasamkaProducts.find((p) => p.id === "tee")?.price, 35);
  });

  test("hoodie has a price", () => {
    assert.equal(instasamkaProducts.find((p) => p.id === "hoodie")?.price, 80);
  });
});
