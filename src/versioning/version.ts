import { PromptTemplate, type TemplateConfig } from "../templates/template";

export interface PromptVersion {
  version: number;
  template: PromptTemplate;
  createdAt: Date;
  changelog: string;
}

export class VersionedPrompt {
  readonly name: string;
  private versions: PromptVersion[] = [];

  constructor(name: string, initialTemplate: PromptTemplate, changelog = "Initial version") {
    this.name = name;
    this.versions.push({
      version: 1,
      template: initialTemplate,
      createdAt: new Date(),
      changelog,
    });
  }

  addVersion(template: PromptTemplate, changelog: string): PromptVersion {
    const version: PromptVersion = {
      version: this.versions.length + 1,
      template,
      createdAt: new Date(),
      changelog,
    };
    this.versions.push(version);
    return version;
  }

  get latest(): PromptTemplate {
    return this.versions[this.versions.length - 1].template;
  }

  get latestVersion(): number {
    return this.versions.length;
  }

  getVersion(version: number): PromptVersion {
    if (version < 1 || version > this.versions.length) {
      throw new Error(`Version ${version} does not exist. Latest: ${this.versions.length}`);
    }
    return this.versions[version - 1];
  }

  getHistory(): PromptVersion[] {
    return [...this.versions];
  }

  diff(versionA: number, versionB: number): { fieldA: string; fieldB: string } {
    const a = this.getVersion(versionA).template;
    const b = this.getVersion(versionB).template;
    return { fieldA: a.template, fieldB: b.template };
  }
}
