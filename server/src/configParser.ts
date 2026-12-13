import { z } from "zod";

const httpUrlSchema = z.url().refine((value) => {
  try {
    const protocol = new URL(value).protocol;
    return protocol === "http:" || protocol === "https:";
  } catch {
    return false;
  }
}, "URL must use HTTP or HTTPS");

const defaultFallbackModels = [
  "MiniMaxAI/MiniMax-M2.7",
  "zai-org/GLM-5.3-Flash",
].join(",");

const fallbackModelsSchema = z
  .string()
  .trim()
  .default(defaultFallbackModels)
  .transform((value) =>
    value === "" ? [] : value.split(",").map((model) => model.trim()),
  )
  .pipe(z.array(z.string().min(1)).max(5));

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  CLIENT_ORIGIN: httpUrlSchema.default("http://localhost:5173"),
  LLM_API_KEY: z.string().trim().min(1),
  LLM_BASE_URL: httpUrlSchema,
  LLM_MODEL: z.string().trim().min(1),
  LLM_FALLBACK_MODELS: fallbackModelsSchema,
  LLM_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(1_000)
    .max(120_000)
    .default(120_000),
});

export const parseConfig = (
  environment: Record<string, string | undefined>,
) => {
  const result = envSchema.safeParse(environment);

  if (!result.success) {
    throw new Error(
      `Invalid server configuration. ${z.prettifyError(result.error)}`,
    );
  }

  const fallbackModels = [
    ...new Set(result.data.LLM_FALLBACK_MODELS),
  ].filter((model) => model !== result.data.LLM_MODEL);

  if (fallbackModels.length > 2) {
    throw new Error(
      "Invalid server configuration. LLM_FALLBACK_MODELS must contain at most two unique fallback models.",
    );
  }

  return {
    port: result.data.PORT,
    clientOrigin: result.data.CLIENT_ORIGIN,
    llmApiKey: result.data.LLM_API_KEY,
    llmBaseUrl: result.data.LLM_BASE_URL,
    llmModel: result.data.LLM_MODEL,
    llmFallbackModels: fallbackModels,
    llmTimeoutMs: result.data.LLM_TIMEOUT_MS,
  };
};
