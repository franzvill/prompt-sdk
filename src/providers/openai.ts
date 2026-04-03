import type { CompletionRequest, CompletionResponse, Provider, ProviderConfig } from "./base";

export class OpenAIProvider implements Provider {
  readonly name = "openai";
  private apiKey: string;
  private baseUrl: string;
  private defaultModel: string;

  constructor(config: ProviderConfig = {}) {
    this.apiKey = config.apiKey ?? process.env.OPENAI_API_KEY ?? "";
    this.baseUrl = config.baseUrl ?? "https://api.openai.com/v1";
    this.defaultModel = config.defaultModel ?? "gpt-4o";
  }

  async complete(request: CompletionRequest): Promise<CompletionResponse> {
    const model = request.model ?? this.defaultModel;
    const start = performance.now();

    const messages: Array<{ role: string; content: string }> = [];
    if (request.systemPrompt) {
      messages.push({ role: "system", content: request.systemPrompt });
    }
    messages.push({ role: "user", content: request.prompt });

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: request.temperature ?? 0,
        max_tokens: request.maxTokens ?? 1024,
      }),
    });

    const data = (await response.json()) as Record<string, any>;
    const latencyMs = performance.now() - start;

    return {
      text: data.choices?.[0]?.message?.content ?? "",
      model,
      tokensUsed: data.usage?.total_tokens ?? null,
      latencyMs,
      raw: data,
    };
  }
}
