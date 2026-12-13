import assert from "node:assert/strict";
import test from "node:test";
import { parseConfig } from "./configParser.js";

const validEnvironment = {
  LLM_API_KEY: "test-api-key",
  LLM_BASE_URL: "https://llm.example.com/v1",
  LLM_MODEL: "test-model",
};

test("parses server configuration and supplies production-safe defaults", () => {
  assert.deepEqual(parseConfig(validEnvironment), {
    port: 8080,
    clientOrigin: "http://localhost:5173",
    llmApiKey: "test-api-key",
    llmBaseUrl: "https://llm.example.com/v1",
    llmModel: "test-model",
    llmFallbackModels: [
      "MiniMaxAI/MiniMax-M2.7",
      "zai-org/GLM-5.3-Flash",
    ],
    llmTimeoutMs: 120_000,
  });
});

test("coerces a configured port from an environment string", () => {
  assert.equal(parseConfig({ ...validEnvironment, PORT: "3000" }).port, 3000);
});

test("uses the configured client origin", () => {
  assert.equal(
    parseConfig({
      ...validEnvironment,
      CLIENT_ORIGIN: "https://ai-code-review.onrender.com",
    }).clientOrigin,
    "https://ai-code-review.onrender.com",
  );
});

test("coerces a configured provider timeout from an environment string", () => {
  assert.equal(
    parseConfig({ ...validEnvironment, LLM_TIMEOUT_MS: "45000" }).llmTimeoutMs,
    45_000,
  );
});

test("parses, trims, and de-duplicates configured fallback models", () => {
  assert.deepEqual(
    parseConfig({
      ...validEnvironment,
      LLM_FALLBACK_MODELS: " fallback-one, test-model, fallback-two, fallback-one ",
    }).llmFallbackModels,
    ["fallback-one", "fallback-two"],
  );
});

test("rejects missing or malformed server configuration", async (t) => {
  const invalidEnvironments = [
    { name: "missing API key", environment: { ...validEnvironment, LLM_API_KEY: "" } },
    { name: "invalid base URL", environment: { ...validEnvironment, LLM_BASE_URL: "not-a-url" } },
    { name: "missing model", environment: { ...validEnvironment, LLM_MODEL: "   " } },
    { name: "invalid client origin", environment: { ...validEnvironment, CLIENT_ORIGIN: "not-a-url" } },
    { name: "non-HTTP client origin", environment: { ...validEnvironment, CLIENT_ORIGIN: "ftp://example.com" } },
    { name: "non-HTTP provider URL", environment: { ...validEnvironment, LLM_BASE_URL: "file:///tmp/provider" } },
    { name: "port below range", environment: { ...validEnvironment, PORT: "0" } },
    { name: "port above range", environment: { ...validEnvironment, PORT: "65536" } },
    { name: "timeout below range", environment: { ...validEnvironment, LLM_TIMEOUT_MS: "999" } },
    { name: "timeout above range", environment: { ...validEnvironment, LLM_TIMEOUT_MS: "120001" } },
    { name: "empty fallback model", environment: { ...validEnvironment, LLM_FALLBACK_MODELS: "fallback-one,,fallback-two" } },
    { name: "too many fallback models", environment: { ...validEnvironment, LLM_FALLBACK_MODELS: "fallback-one,fallback-two,fallback-three" } },
  ];

  for (const { name, environment } of invalidEnvironments) {
    await t.test(name, () => {
      assert.throws(
        () => parseConfig(environment),
        /Invalid server configuration/,
      );
    });
  }
});
