import { describe, it, expect } from "vitest";
import { PromptTemplate } from "../src/templates/template";
import { VersionedPrompt } from "../src/versioning/version";

describe("VersionedPrompt", () => {
  it("starts at version 1", () => {
    const t = new PromptTemplate({ name: "test", template: "v1" });
    const vp = new VersionedPrompt("test", t);
    expect(vp.latestVersion).toBe(1);
    expect(vp.latest.template).toBe("v1");
  });

  it("adds versions", () => {
    const v1 = new PromptTemplate({ name: "test", template: "v1" });
    const v2 = new PromptTemplate({ name: "test", template: "v2" });
    const vp = new VersionedPrompt("test", v1);

    vp.addVersion(v2, "Updated template");
    expect(vp.latestVersion).toBe(2);
    expect(vp.latest.template).toBe("v2");
  });

  it("retrieves specific versions", () => {
    const v1 = new PromptTemplate({ name: "test", template: "v1" });
    const v2 = new PromptTemplate({ name: "test", template: "v2" });
    const vp = new VersionedPrompt("test", v1);
    vp.addVersion(v2, "Update");

    expect(vp.getVersion(1).template.template).toBe("v1");
    expect(vp.getVersion(2).template.template).toBe("v2");
  });

  it("throws on invalid version", () => {
    const t = new PromptTemplate({ name: "test", template: "v1" });
    const vp = new VersionedPrompt("test", t);
    expect(() => vp.getVersion(0)).toThrow();
    expect(() => vp.getVersion(2)).toThrow();
  });

  it("returns history", () => {
    const v1 = new PromptTemplate({ name: "test", template: "v1" });
    const vp = new VersionedPrompt("test", v1, "Initial");
    vp.addVersion(
      new PromptTemplate({ name: "test", template: "v2" }),
      "Improved"
    );

    const history = vp.getHistory();
    expect(history).toHaveLength(2);
    expect(history[0].changelog).toBe("Initial");
    expect(history[1].changelog).toBe("Improved");
  });

  it("diffs two versions", () => {
    const v1 = new PromptTemplate({ name: "test", template: "Tell me about {{topic}}" });
    const v2 = new PromptTemplate({ name: "test", template: "Explain {{topic}} in detail" });
    const vp = new VersionedPrompt("test", v1);
    vp.addVersion(v2, "More detailed");

    const diff = vp.diff(1, 2);
    expect(diff.fieldA).toBe("Tell me about {{topic}}");
    expect(diff.fieldB).toBe("Explain {{topic}} in detail");
  });
});
