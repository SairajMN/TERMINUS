import OpenAI from "openai";
import { consumeOpenAIStream, toOpenAIMessages, toOpenAITools } from "./openai";
import type { ChatRequest, ModelEvent, ModelGateway } from "./types";

const DEFAULT_BASE_URL = "https://api.tokenfactory.us-central1.nebius.com/v1/";
const DEFAULT_MODEL = "nvidia/nemotron-3-super-120b-a12b";
const DEFAULT_MAX_TOKENS = 8192;

export const NEBIUS_MODEL_ALIASES: Record<string, string> = {
  "Z-ai/GLM-5.3": "zai-org/GLM-5.1",
  "z-ai/glm-5.3": "zai-org/GLM-5.1",
  "glm-5.3": "zai-org/GLM-5.1",
  "glm-5.1": "zai-org/GLM-5.1",
  "GLM-5.1": "zai-org/GLM-5.1",
  "GLM-5.3": "zai-org/GLM-5.1",
  "MiniMax/MiniMax-M3": "MiniMaxAI/MiniMax-M3",
  "minimax/minimax-m3": "MiniMaxAI/MiniMax-M3",
  "Moonshot/Kimi-K2.7-Code": "Qwen/Qwen3-235B-A22B-Instruct-2507",
  "Kimi-K2.7-Code": "Qwen/Qwen3-235B-A22B-Instruct-2507",
  "deepseek-ai/DeepSeek-V4-Pro": "deepseek-ai/DeepSeek-V3-0324",
  "deepseek-ai/DeepSeek-V4-Flash": "deepseek-ai/DeepSeek-V3-0324",
  "deepseek-ai/DeepSeek-R1": "deepseek-ai/DeepSeek-R1-0528",
  "Qwen/Qwen3-Coder-480B-A35B-Instruct": "Qwen/Qwen3-235B-A22B-Instruct-2507",
  "Qwen/Qwen3-Coder-30B-A3B-Instruct": "Qwen/Qwen3-30B-A3B-Instruct-2507",
  "Qwen/Qwen3-235B-A22B-Thinking-2507": "Qwen/Qwen3-235B-A22B-Instruct-2507",
};

export function resolveNebiusModel(requested?: string): string {
  if (!requested) return DEFAULT_MODEL;
  const trimmed = requested.trim();
  if (NEBIUS_MODEL_ALIASES[trimmed]) return NEBIUS_MODEL_ALIASES[trimmed];
  const lower = trimmed.toLowerCase();
  for (const [alias, target] of Object.entries(NEBIUS_MODEL_ALIASES)) {
    if (alias.toLowerCase() === lower) return target;
  }
  return trimmed;
}

export function nebiusGateway(
  options: { apiKey?: string; baseURL?: string; model?: string } = {},
): ModelGateway {
  return {
    async *complete(request: ChatRequest, signal?: AbortSignal): AsyncIterable<ModelEvent> {
      const apiKey = options.apiKey ?? process.env.NEBIUS_API_KEY;
      if (!apiKey) {
        throw new Error(
          "NEBIUS_API_KEY is not set. Get a key at https://tokenfactory.nebius.com and export it. See the getting-started screen for details.",
        );
      }
      const client = new OpenAI({
        apiKey,
        baseURL: options.baseURL ?? process.env.NEBIUS_BASE_URL ?? DEFAULT_BASE_URL,
        maxRetries: 3,
      });
      const rawModel = options.model ?? process.env.NEBIUS_MODEL ?? DEFAULT_MODEL;
      const model = resolveNebiusModel(rawModel);
      const stream = await client.chat.completions.create(
        {
          model,
          messages: toOpenAIMessages(request),
          ...(request.tools.length > 0 ? { tools: toOpenAITools(request.tools) } : {}),
          max_tokens: request.maxTokens ?? DEFAULT_MAX_TOKENS,
          stream: true,
          stream_options: { include_usage: true },
        },
        { signal },
      );
      yield* consumeOpenAIStream(stream as AsyncIterable<never>);
    },
  };
}

export function openaiCompatibleGateway(options: {
  apiKey?: string;
  envKey?: string;
  baseURL: string;
  model: string;
  allowEmptyKey?: boolean;
}): ModelGateway {
  return {
    async *complete(request: ChatRequest, signal?: AbortSignal): AsyncIterable<ModelEvent> {
      const apiKey =
        options.apiKey ??
        (options.envKey ? process.env[options.envKey] : undefined) ??
        (options.allowEmptyKey ? "ollama" : undefined);
      if (!apiKey) {
        const keyName = options.envKey ?? "API_KEY";
        throw new Error(`${keyName} is not set. Export ${keyName} in your environment.`);
      }
      const client = new OpenAI({
        apiKey,
        baseURL: options.baseURL,
        maxRetries: 3,
      });
      const stream = await client.chat.completions.create(
        {
          model: options.model,
          messages: toOpenAIMessages(request),
          ...(request.tools.length > 0 ? { tools: toOpenAITools(request.tools) } : {}),
          max_tokens: request.maxTokens ?? DEFAULT_MAX_TOKENS,
          stream: true,
          stream_options: { include_usage: true },
        },
        { signal },
      );
      yield* consumeOpenAIStream(stream as AsyncIterable<never>);
    },
  };
}
