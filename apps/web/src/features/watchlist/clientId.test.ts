import { beforeEach, describe, expect, it } from "vitest";
import { ClientIdSchema } from "@sarwa/shared";
import { getClientId } from "./clientId";

describe("getClientId", () => {
  beforeEach(() => localStorage.clear());

  it("creates a valid id once and then keeps returning it", () => {
    const first = getClientId();

    expect(ClientIdSchema.safeParse(first).success).toBe(true);
    expect(getClientId()).toBe(first);
    expect(localStorage.getItem("sarwa.clientId")).toBe(first);
  });

  it("replaces a corrupted stored value rather than sending it", () => {
    localStorage.setItem("sarwa.clientId", "not-a-uuid");

    expect(ClientIdSchema.safeParse(getClientId()).success).toBe(true);
  });
});
