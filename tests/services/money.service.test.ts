import {
  convertAmountFromLowestUnit,
  formatMoney,
} from "@/lib/utils/parseMoney";
import assert from "node:assert";
import { describe, it } from "vitest";

describe("parseMoney — lowest-unit currency conversion", () => {
  it("divides by 100 for standard 2-decimal currencies", () => {
    assert.strictEqual(convertAmountFromLowestUnit("2500", "USD"), 25);
    assert.strictEqual(convertAmountFromLowestUnit("999", "EUR"), 9.99);
  });

  it("does not divide zero-decimal currencies (JPY/KRW)", () => {
    assert.strictEqual(convertAmountFromLowestUnit("2500", "JPY"), 2500);
    assert.strictEqual(convertAmountFromLowestUnit("15000", "KRW"), 15000);
  });

  it("formatMoney renders a localized currency string", () => {
    const formatted = formatMoney(25, "USD");
    assert.ok(formatted.includes("25"));
    assert.ok(formatted.includes("$") || formatted.includes("USD"));
  });

  it("formatMoney defaults to $0.00-equivalent when no amount is given", () => {
    const formatted = formatMoney(undefined, "USD");
    assert.ok(formatted.includes("0"));
  });
});
