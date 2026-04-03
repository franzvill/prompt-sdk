# prompt-sdk

**Typed prompt engineering toolkit for TypeScript — templating, version control, A/B testing, token counting, and multi-provider support.**

Treat prompts as code: version them, test variants, count tokens, and deploy across providers with type safety.

## Why prompt-sdk?

Prompts are the interface to LLMs, but they're usually managed as raw strings — no types, no versioning, no testing. prompt-sdk brings software engineering practices to prompt management.

## Features

- **Typed Templates** — Mustache-based templating with variable extraction, validation, and default values
- **Prompt Registry** — Centralized store for managing named templates
- **Version Control** — Track prompt versions with changelogs and diffs
- **A/B Testing** — Weighted random or deterministic (hash-based) variant selection
- **Token Counting** — Accurate token counts via tiktoken for cost estimation
- **Multi-Provider** — OpenAI and Anthropic providers with a common interface
- **Pipeline** — Wire templates to providers with validation, batching, and concurrency control

## Installation

```bash
npm install prompt-sdk
```

## Quick Start

### Templates

```typescript
import { PromptTemplate } from "prompt-sdk";

const template = new PromptTemplate({
  name: "summarize",
  template: "Summarize the following {{format}}: {{content}}",
  variables: { format: "article" }, // defaults
});

// Render with variables
const prompt = template.render({ content: "Long article text..." });
// → "Summarize the following article: Long article text..."

// Validate before rendering
const { valid, missing } = template.validate({ content: "text" });

// Extract required variables
template.getRequiredVariables(); // → ["format", "content"]
```

### Version Control

```typescript
import { PromptTemplate, VersionedPrompt } from "prompt-sdk";

const v1 = new PromptTemplate({
  name: "qa",
  template: "Answer: {{question}}",
});

const versioned = new VersionedPrompt("qa", v1, "Initial version");

// Add a new version
const v2 = new PromptTemplate({
  name: "qa",
  template: "Answer concisely: {{question}}\nContext: {{context}}",
});
versioned.addVersion(v2, "Added context support");

// Access versions
versioned.latest;              // → v2 template
versioned.getVersion(1);       // → v1 with metadata
versioned.getHistory();        // → full changelog
versioned.diff(1, 2);         // → compare template text
```

### A/B Testing

```typescript
import { PromptTemplate, ABTest } from "prompt-sdk";

const test = new ABTest("tone-test", [
  {
    name: "formal",
    template: new PromptTemplate({
      name: "formal",
      template: "Please provide a detailed analysis of {{topic}}.",
    }),
    weight: 7,
  },
  {
    name: "casual",
    template: new PromptTemplate({
      name: "casual",
      template: "Tell me about {{topic}} in simple terms.",
    }),
    weight: 3,
  },
]);

// Random selection (respects weights)
const result = test.select({ topic: "quantum computing" });
// → { variant: "formal", renderedPrompt: "Please provide..." }

// Deterministic by user ID (consistent experience)
const result2 = test.selectByHash("user-42", { topic: "AI" });
```

### Token Counting

```typescript
import { TokenCounter } from "prompt-sdk";

const counter = new TokenCounter("gpt-4o");

const { tokens } = await counter.count("Hello, how are you?");
console.log(`Token count: ${tokens}`);

// Check if text fits within budget
const fits = await counter.fits(longText, 4096);
```

### Multi-Provider Pipeline

```typescript
import { PromptTemplate, PromptPipeline, OpenAIProvider, AnthropicProvider } from "prompt-sdk";

const template = new PromptTemplate({
  name: "extract",
  template: "Extract key entities from: {{text}}",
});

// OpenAI
const openai = new PromptPipeline(new OpenAIProvider({ apiKey: "sk-..." }));
const result = await openai.run(template, { text: "Apple announced..." });

// Anthropic
const claude = new PromptPipeline(new AnthropicProvider({ apiKey: "sk-ant-..." }));
const result2 = await claude.run(template, { text: "Apple announced..." });

// Batch processing with concurrency
const results = await openai.runBatch(template, [
  { text: "Article 1..." },
  { text: "Article 2..." },
  { text: "Article 3..." },
], { concurrency: 3 });
```

### Template Registry

```typescript
import { PromptTemplate, PromptRegistry } from "prompt-sdk";

const registry = new PromptRegistry();

registry.register(new PromptTemplate({ name: "summarize", template: "..." }));
registry.register(new PromptTemplate({ name: "translate", template: "..." }));

const t = registry.get("summarize");
registry.list();   // → ["summarize", "translate"]
registry.has("qa"); // → false
```

## Architecture

```
prompt-sdk/
├── src/
│   ├── templates/
│   │   ├── template.ts      # PromptTemplate (render, validate, extend)
│   │   └── registry.ts      # PromptRegistry (named template store)
│   ├── versioning/
│   │   └── version.ts       # VersionedPrompt (history, diff, changelog)
│   ├── testing/
│   │   └── ab-test.ts       # ABTest (weighted random, hash-based selection)
│   ├── tokenizer/
│   │   └── counter.ts       # TokenCounter (tiktoken-based)
│   ├── providers/
│   │   ├── base.ts          # Provider interface
│   │   ├── openai.ts        # OpenAI provider
│   │   └── anthropic.ts     # Anthropic provider
│   ├── pipeline.ts          # PromptPipeline (template → provider)
│   └── index.ts             # Public API
└── tests/
    ├── template.test.ts     # Template + registry tests
    ├── versioning.test.ts   # Version control tests
    └── ab-test.test.ts      # A/B testing tests
```

## License

MIT — see [LICENSE](LICENSE).
