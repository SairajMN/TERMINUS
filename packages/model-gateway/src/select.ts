import { anthropicGateway } from "./anthropic-gateway";
import { nebiusGateway, openaiCompatibleGateway, resolveNebiusModel } from "./nebius-gateway";
import type { ModelGateway } from "./types";

export type ProviderName =
  | "nebius"
  | "anthropic"
  | "openai"
  | "gemini"
  | "openrouter"
  | "deepseek"
  | "groq"
  | "ollama";

export const selectGateway = (
  options: { provider?: ProviderName; model?: string; apiKey?: string; baseURL?: string } = {},
): { gateway: ModelGateway; label: string } => {
  const provider: ProviderName =
    options.provider ??
    (options.apiKey || process.env.NEBIUS_API_KEY
      ? "nebius"
      : process.env.ANTHROPIC_API_KEY
        ? "anthropic"
        : process.env.OPENAI_API_KEY
          ? "openai"
          : process.env.GEMINI_API_KEY
            ? "gemini"
            : process.env.OPENROUTER_API_KEY
              ? "openrouter"
              : process.env.DEEPSEEK_API_KEY
                ? "deepseek"
                : process.env.GROQ_API_KEY
                  ? "groq"
                  : "nebius");
  if (provider === "anthropic") {
    return {
      gateway: anthropicGateway({ model: options.model, apiKey: options.apiKey }),
      label: `anthropic ${options.model ?? process.env.ANTHROPIC_MODEL ?? "claude-sonnet-4-6"}`,
    };
  }
  if (provider === "openai") {
    const model = options.model ?? process.env.OPENAI_MODEL ?? "gpt-4o";
    return {
      gateway: openaiCompatibleGateway({
        apiKey: options.apiKey,
        envKey: "OPENAI_API_KEY",
        baseURL: options.baseURL ?? process.env.OPENAI_BASE_URL ?? "https://api.openai.com/v1/",
        model,
      }),
      label: `openai ${model}`,
    };
  }
  if (provider === "gemini") {
    const model = options.model ?? process.env.GEMINI_MODEL ?? "gemini-2.5-pro";
    return {
      gateway: openaiCompatibleGateway({
        apiKey: options.apiKey,
        envKey: "GEMINI_API_KEY",
        baseURL:
          options.baseURL ??
          process.env.GEMINI_BASE_URL ??
          "https://generativelanguage.googleapis.com/v1beta/openai/",
        model,
      }),
      label: `gemini ${model}`,
    };
  }
  if (provider === "openrouter") {
    const model = options.model ?? process.env.OPENROUTER_MODEL ?? "anthropic/claude-sonnet-4-6";
    return {
      gateway: openaiCompatibleGateway({
        apiKey: options.apiKey,
        envKey: "OPENROUTER_API_KEY",
        baseURL:
          options.baseURL ?? process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1/",
        model,
      }),
      label: `openrouter ${model}`,
    };
  }
  if (provider === "deepseek") {
    const model = options.model ?? process.env.DEEPSEEK_MODEL ?? "deepseek-chat";
    return {
      gateway: openaiCompatibleGateway({
        apiKey: options.apiKey,
        envKey: "DEEPSEEK_API_KEY",
        baseURL: options.baseURL ?? process.env.DEEPSEEK_BASE_URL ?? "https://api.deepseek.com/v1/",
        model,
      }),
      label: `deepseek ${model}`,
    };
  }
  if (provider === "groq") {
    const model = options.model ?? process.env.GROQ_MODEL ?? "llama-3.3-70b-versatile";
    return {
      gateway: openaiCompatibleGateway({
        apiKey: options.apiKey,
        envKey: "GROQ_API_KEY",
        baseURL: options.baseURL ?? process.env.GROQ_BASE_URL ?? "https://api.groq.com/openai/v1/",
        model,
      }),
      label: `groq ${model}`,
    };
  }
  if (provider === "ollama") {
    const model = options.model ?? process.env.OLLAMA_MODEL ?? "qwen2.5-coder:32b";
    return {
      gateway: openaiCompatibleGateway({
        apiKey: options.apiKey,
        baseURL: options.baseURL ?? process.env.OLLAMA_BASE_URL ?? "http://localhost:11434/v1/",
        model,
        allowEmptyKey: true,
      }),
      label: `ollama ${model}`,
    };
  }
  const resolvedModel = resolveNebiusModel(options.model ?? process.env.NEBIUS_MODEL);
  return {
    gateway: nebiusGateway({
      model: resolvedModel,
      apiKey: options.apiKey,
      baseURL: options.baseURL,
    }),
    label: `nebius ${resolvedModel}`,
  };
};
