import type { CompletionRequest, CompletionResponse, Provider, ProviderConfig } from "./base";

export class AnthropicProvider implements Provider {
  readonly name = "anthropic";
  private apiKey: string;
  private baseUrl: string;
  private defaultModel: string;

  constructor(config: ProviderConfig = {}) {
    this.apiKey = config.apiKey ?? process.env.ANTHROPIC_API_KEY ?? "";
    this.baseUrl = config.baseUrl ?? "https://api.anthropic.com/v1";
    this.defaultModel = config.defaultModel ?? "claude-sonnet-4-6";
  }

  async complete(request: CompletionRequest): Promise<CompletionResponse> {
    const model = request.model ?? this.defaultModel;
    const start = performance.now();

    const body: Record<string, unknown> = {
      model,
      max_tokens: request.maxTokens ?? 1024,
      messages: [{ role: "user", content: request.prompt }],
    };

    if (request.systemPrompt) {
      body.system = request.systemPrompt;
    }
    if (request.temperature !== undefined) {
      body.temperature = request.temperature;
    }

    const response = await fetch(`${this.baseUrl}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": this.apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify(body),
    });

    const data = (await response.json()) as Record<string, any>;
    const latencyMs = performance.now() - start;

    const usage = data.usage;
    const tokensUsed = usage ? usage.input_tokens + usage.output_tokens : null;

    return {
      text: data.content?.[0]?.text ?? "",
      model,
      tokensUsed,
      latencyMs,
      raw: data,
    };
  }
}
