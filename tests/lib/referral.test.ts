import { describe, expect, it } from "vitest";
import {
  buildReferralLink,
  buildShareTargets,
  generateReferralCode,
  normalizeReferralCode,
} from "@/lib/referral";

describe("referral helpers", () => {
  it("normalizes valid referral codes and rejects invalid input", () => {
    expect(normalizeReferralCode(" uz12ab ")).toBe("UZ12AB");
    expect(normalizeReferralCode("bad code")).toBeNull();
    expect(normalizeReferralCode(null)).toBeNull();
  });

  it("creates deterministic codes and correctly encoded share links", () => {
    expect(generateReferralCode("user-123")).toBe(generateReferralCode("user-123"));
    expect(buildReferralLink("UZ12AB", "https://example.test/")).toBe(
      "https://example.test/signup?ref=UZ12AB",
    );

    const targets = buildShareTargets("https://example.test/signup?ref=UZ12AB");
    expect(targets.whatsapp).toContain(encodeURIComponent("https://example.test/signup?ref=UZ12AB"));
    expect(targets.telegram).toContain("url=https%3A%2F%2Fexample.test");
  });
});
