import { PromptTemplate } from "./template";

export class PromptRegistry {
  private templates = new Map<string, PromptTemplate>();

  register(template: PromptTemplate): void {
    this.templates.set(template.name, template);
  }

  get(name: string): PromptTemplate {
    const template = this.templates.get(name);
    if (!template) {
      throw new Error(`Template "${name}" not found in registry`);
    }
    return template;
  }

  has(name: string): boolean {
    return this.templates.has(name);
  }

  list(): string[] {
    return [...this.templates.keys()];
  }

  remove(name: string): boolean {
    return this.templates.delete(name);
  }

  clear(): void {
    this.templates.clear();
  }

  get size(): number {
    return this.templates.size;
  }
}
