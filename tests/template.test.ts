import { describe, it, expect } from "vitest";
import { PromptTemplate } from "../src/templates/template";
import { PromptRegistry } from "../src/templates/registry";

describe("PromptTemplate", () => {
  it("renders variables", () => {
    const t = new PromptTemplate({
      name: "greet",
      template: "Hello, {{name}}! You are a {{role}}.",
    });
    expect(t.render({ name: "Alice", role: "developer" })).toBe(
      "Hello, Alice! You are a developer."
    );
  });

  it("uses default variables", () => {
    const t = new PromptTemplate({
      name: "greet",
      template: "Hello, {{name}}!",
      variables: { name: "World" },
    });
    expect(t.render()).toBe("Hello, World!");
  });

  it("overrides default variables", () => {
    const t = new PromptTemplate({
      name: "greet",
      template: "Hello, {{name}}!",
      variables: { name: "World" },
    });
    expect(t.render({ name: "Alice" })).toBe("Hello, Alice!");
  });

  it("extracts required variables", () => {
    const t = new PromptTemplate({
      name: "test",
      template: "{{greeting}}, {{name}}! Today is {{day}}.",
    });
    expect(t.getRequiredVariables()).toEqual(["greeting", "name", "day"]);
  });

  it("validates complete variables", () => {
    const t = new PromptTemplate({
      name: "test",
      template: "{{a}} and {{b}}",
    });
    expect(t.validate({ a: "1", b: "2" })).toEqual({ valid: true, missing: [] });
  });

  it("validates missing variables", () => {
    const t = new PromptTemplate({
      name: "test",
      template: "{{a}} and {{b}}",
    });
    const result = t.validate({ a: "1" });
    expect(result.valid).toBe(false);
    expect(result.missing).toEqual(["b"]);
  });

  it("validation considers defaults", () => {
    const t = new PromptTemplate({
      name: "test",
      template: "{{a}} and {{b}}",
      variables: { b: "default" },
    });
    expect(t.validate({ a: "1" })).toEqual({ valid: true, missing: [] });
  });

  it("extends a template", () => {
    const base = new PromptTemplate({
      name: "base",
      template: "Hello, {{name}}!",
      variables: { name: "World" },
    });
    const extended = base.extend({ name: "v2", variables: { name: "Alice" } });
    expect(extended.name).toBe("v2");
    expect(extended.render()).toBe("Hello, Alice!");
  });
});

describe("PromptRegistry", () => {
  it("registers and retrieves templates", () => {
    const registry = new PromptRegistry();
    const t = new PromptTemplate({ name: "test", template: "Hello" });
    registry.register(t);
    expect(registry.get("test")).toBe(t);
  });

  it("throws on missing template", () => {
    const registry = new PromptRegistry();
    expect(() => registry.get("missing")).toThrow('Template "missing" not found');
  });

  it("lists templates", () => {
    const registry = new PromptRegistry();
    registry.register(new PromptTemplate({ name: "a", template: "A" }));
    registry.register(new PromptTemplate({ name: "b", template: "B" }));
    expect(registry.list()).toEqual(["a", "b"]);
    expect(registry.size).toBe(2);
  });

  it("removes templates", () => {
    const registry = new PromptRegistry();
    registry.register(new PromptTemplate({ name: "a", template: "A" }));
    expect(registry.remove("a")).toBe(true);
    expect(registry.has("a")).toBe(false);
  });
});
