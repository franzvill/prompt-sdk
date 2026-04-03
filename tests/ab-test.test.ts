import { describe, it, expect } from "vitest";
import { PromptTemplate } from "../src/templates/template";
import { ABTest } from "../src/testing/ab-test";

describe("ABTest", () => {
  const variantA = {
    name: "concise",
    template: new PromptTemplate({ name: "a", template: "Briefly: {{topic}}" }),
  };
  const variantB = {
    name: "detailed",
    template: new PromptTemplate({ name: "b", template: "In detail, explain: {{topic}}" }),
  };

  it("requires at least 2 variants", () => {
    expect(() => new ABTest("test", [variantA])).toThrow("at least 2 variants");
  });

  it("selects a variant", () => {
    const test = new ABTest("test", [variantA, variantB]);
    const result = test.select({ topic: "AI" });
    expect(["concise", "detailed"]).toContain(result.variant);
    expect(result.renderedPrompt).toContain("AI");
  });

  it("deterministic selection by hash", () => {
    const test = new ABTest("test", [variantA, variantB]);

    const result1 = test.selectByHash("user-123", { topic: "AI" });
    const result2 = test.selectByHash("user-123", { topic: "AI" });
    expect(result1.variant).toBe(result2.variant);
  });

  it("distributes across variants with different keys", () => {
    const test = new ABTest("test", [variantA, variantB]);
    const variants = new Set<string>();

    for (let i = 0; i < 100; i++) {
      const result = test.selectByHash(`user-${i}`, { topic: "AI" });
      variants.add(result.variant);
    }

    expect(variants.size).toBe(2);
  });

  it("lists variant names", () => {
    const test = new ABTest("test", [variantA, variantB]);
    expect(test.getVariants()).toEqual(["concise", "detailed"]);
  });

  it("respects weights", () => {
    const weighted = new ABTest("test", [
      { ...variantA, weight: 9 },
      { ...variantB, weight: 1 },
    ]);

    const counts = { concise: 0, detailed: 0 };
    for (let i = 0; i < 1000; i++) {
      const result = weighted.selectByHash(`key-${i}`, { topic: "x" });
      counts[result.variant as keyof typeof counts]++;
    }

    // With 9:1 weight, variant A should dominate
    expect(counts.concise).toBeGreaterThan(counts.detailed);
  });
});
