import { describe, expect, it } from "vitest";
import { noteInputSchema } from "../../lib/validation/notes";

describe("note input validation", () => {
  it("accepts Unicode content and up to ten trimmed tags", () => {
    const result = noteInputSchema.safeParse({
      content: "A good day 🌱",
      tags: "  sun  , friends, little wins ",
      locale: "en",
    });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.tags).toEqual(["sun", "friends", "little wins"]);
  });

  it("rejects content beyond 1,000 characters", () => {
    expect(noteInputSchema.safeParse({ content: "a".repeat(1001), tags: "", locale: "en" }).success).toBe(false);
  });

  it("rejects more than ten tags or an overlong tag", () => {
    expect(noteInputSchema.safeParse({ content: "A note", tags: Array(11).fill("tag").join(","), locale: "en" }).success).toBe(false);
    expect(noteInputSchema.safeParse({ content: "A note", tags: "x".repeat(31), locale: "en" }).success).toBe(false);
  });
});
