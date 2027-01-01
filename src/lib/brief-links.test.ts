import { describe, expect, it } from "vitest";
import { clientBriefPath } from "./brief-links";

describe("client brief links", () => {
  it("uses the matching brief and client token for each link", () => {
    expect(clientBriefPath("brief-a", "client-a")).toBe("/c/client-a?id=brief-a");
    expect(clientBriefPath("brief-b", "client-b")).toBe("/c/client-b?id=brief-b");
    expect(clientBriefPath("brief / 1", "client/1")).toBe("/c/client%2F1?id=brief%20%2F%201");
  });
});
