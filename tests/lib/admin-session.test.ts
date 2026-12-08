import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createAdminSessionValue,
  verifyAdminAccessToken,
  verifyAdminSessionValue,
} from "@/lib/server/admin-session";

describe("admin session helpers", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("only accepts configured credentials and unexpired signed sessions", () => {
    vi.stubEnv("ADMIN_ACCESS_TOKEN", "a".repeat(32));
    vi.stubEnv("ADMIN_SESSION_SECRET", "b".repeat(32));
    const now = Date.now();
    const session = createAdminSessionValue(now);

    expect(verifyAdminAccessToken("a".repeat(32))).toBe(true);
    expect(verifyAdminAccessToken("wrong-token")).toBe(false);
    expect(verifyAdminSessionValue(session, now)).toBe(true);
    expect(verifyAdminSessionValue(`${session}tampered`, now)).toBe(false);
    expect(verifyAdminSessionValue(session, now + 13 * 60 * 60 * 1000)).toBe(false);
  });
});
