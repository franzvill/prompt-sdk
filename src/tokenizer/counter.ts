export interface TokenCount {
  tokens: number;
  model: string;
  text: string;
}

export class TokenCounter {
  private encoder: any = null;
  private model: string;

  constructor(model: string = "gpt-4o") {
    this.model = model;
  }

  async count(text: string): Promise<TokenCount> {
    const encoder = await this.getEncoder();
    const tokens = encoder.encode(text);
    const count = tokens.length;
    encoder.free();
    return { tokens: count, model: this.model, text };
  }

  async countMany(texts: string[]): Promise<TokenCount[]> {
    return Promise.all(texts.map((t) => this.count(t)));
  }

  async fits(text: string, maxTokens: number): Promise<boolean> {
    const result = await this.count(text);
    return result.tokens <= maxTokens;
  }

  private async getEncoder() {
    const tiktoken = await import("tiktoken");
    return tiktoken.encoding_for_model(this.model as any);
  }
}
