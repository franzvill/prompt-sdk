import Mustache from "mustache";

export interface TemplateConfig {
  name: string;
  template: string;
  description?: string;
  variables?: Record<string, string>;
  metadata?: Record<string, unknown>;
}

export class PromptTemplate {
  readonly name: string;
  readonly template: string;
  readonly description: string;
  readonly variables: Record<string, string>;
  readonly metadata: Record<string, unknown>;

  constructor(config: TemplateConfig) {
    this.name = config.name;
    this.template = config.template;
    this.description = config.description ?? "";
    this.variables = config.variables ?? {};
    this.metadata = config.metadata ?? {};
  }

  render(variables: Record<string, unknown> = {}): string {
    const merged = { ...this.variables, ...variables };
    return Mustache.render(this.template, merged);
  }

  getRequiredVariables(): string[] {
    const tokens = Mustache.parse(this.template);
    const vars: string[] = [];
    for (const token of tokens) {
      if (token[0] === "name" || token[0] === "#" || token[0] === "^") {
        vars.push(token[1]);
      }
    }
    return [...new Set(vars)];
  }

  validate(variables: Record<string, unknown>): { valid: boolean; missing: string[] } {
    const required = this.getRequiredVariables();
    const provided = new Set(Object.keys(variables));
    const defaulted = new Set(Object.keys(this.variables));
    const missing = required.filter((v) => !provided.has(v) && !defaulted.has(v));
    return { valid: missing.length === 0, missing };
  }

  extend(overrides: Partial<TemplateConfig>): PromptTemplate {
    return new PromptTemplate({
      name: overrides.name ?? this.name,
      template: overrides.template ?? this.template,
      description: overrides.description ?? this.description,
      variables: { ...this.variables, ...overrides.variables },
      metadata: { ...this.metadata, ...overrides.metadata },
    });
  }
}
