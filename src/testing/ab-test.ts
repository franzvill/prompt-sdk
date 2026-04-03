import { PromptTemplate } from "../templates/template";

export interface Variant {
  name: string;
  template: PromptTemplate;
  weight?: number;
}

export interface ABTestResult {
  variant: string;
  renderedPrompt: string;
}

export class ABTest {
  readonly name: string;
  private variants: Variant[];

  constructor(name: string, variants: Variant[]) {
    if (variants.length < 2) {
      throw new Error("A/B test requires at least 2 variants");
    }
    this.name = name;
    this.variants = variants;
  }

  select(variables: Record<string, unknown> = {}): ABTestResult {
    const variant = this.weightedRandom();
    return {
      variant: variant.name,
      renderedPrompt: variant.template.render(variables),
    };
  }

  selectByHash(key: string, variables: Record<string, unknown> = {}): ABTestResult {
    const hash = this.simpleHash(key);
    const totalWeight = this.variants.reduce((sum, v) => sum + (v.weight ?? 1), 0);
    const target = hash % totalWeight;

    let cumulative = 0;
    for (const variant of this.variants) {
      cumulative += variant.weight ?? 1;
      if (target < cumulative) {
        return {
          variant: variant.name,
          renderedPrompt: variant.template.render(variables),
        };
      }
    }

    const last = this.variants[this.variants.length - 1];
    return {
      variant: last.name,
      renderedPrompt: last.template.render(variables),
    };
  }

  getVariants(): string[] {
    return this.variants.map((v) => v.name);
  }

  private weightedRandom(): Variant {
    const totalWeight = this.variants.reduce((sum, v) => sum + (v.weight ?? 1), 0);
    let random = Math.random() * totalWeight;

    for (const variant of this.variants) {
      random -= variant.weight ?? 1;
      if (random <= 0) return variant;
    }

    return this.variants[this.variants.length - 1];
  }

  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0;
    }
    return Math.abs(hash);
  }
}
