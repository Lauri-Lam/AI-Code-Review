import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().int().min(1).max(65535).default(8080),
  CLIENT_ORIGIN: z.url().default("http://localhost:5173"),
  LLM_API_KEY: z.string().trim().min(1),
  LLM_BASE_URL: z.url(),
  LLM_MODEL: z.string().trim().min(1),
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

  return {
    port: result.data.PORT,
    clientOrigin: result.data.CLIENT_ORIGIN,
    llmApiKey: result.data.LLM_API_KEY,
    llmBaseUrl: result.data.LLM_BASE_URL,
    llmModel: result.data.LLM_MODEL,
  };
};
