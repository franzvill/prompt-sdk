import type { CompletionResponse, Provider } from "./providers/base";
import { PromptTemplate } from "./templates/template";

export class PromptPipeline {
  private provider: Provider;
  private systemPrompt?: string;

  constructor(provider: Provider, systemPrompt?: string) {
    this.provider = provider;
    this.systemPrompt = systemPrompt;
  }

  async run(
    template: PromptTemplate,
    variables: Record<string, unknown> = {},
    options: { temperature?: number; maxTokens?: number; model?: string } = {}
  ): Promise<CompletionResponse> {
    const validation = template.validate(variables);
    if (!validation.valid) {
      throw new Error(`Missing variables: ${validation.missing.join(", ")}`);
    }

    const prompt = template.render(variables);

    return this.provider.complete({
      prompt,
      systemPrompt: this.systemPrompt,
      temperature: options.temperature,
      maxTokens: options.maxTokens,
      model: options.model,
    });
  }

  async runBatch(
    template: PromptTemplate,
    variablesList: Record<string, unknown>[],
    options: { temperature?: number; maxTokens?: number; concurrency?: number } = {}
  ): Promise<CompletionResponse[]> {
    const concurrency = options.concurrency ?? 5;
    const results: CompletionResponse[] = [];

    for (let i = 0; i < variablesList.length; i += concurrency) {
      const batch = variablesList.slice(i, i + concurrency);
      const batchResults = await Promise.all(
        batch.map((vars) => this.run(template, vars, options))
      );
      results.push(...batchResults);
    }

    return results;
  }
}
