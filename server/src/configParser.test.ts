import assert from "node:assert/strict";
import test from "node:test";
import { parseConfig } from "./configParser.js";

const validEnvironment = {
  LLM_API_KEY: "test-api-key",
  LLM_BASE_URL: "https://llm.example.com/v1",
  LLM_MODEL: "test-model",
};

test("parses server configuration and supplies the default port", () => {
  assert.deepEqual(parseConfig(validEnvironment), {
    port: 8080,
    llmApiKey: "test-api-key",
    llmBaseUrl: "https://llm.example.com/v1",
    llmModel: "test-model",
  });
});

test("coerces a configured port from an environment string", () => {
  assert.equal(parseConfig({ ...validEnvironment, PORT: "3000" }).port, 3000);
});

test("rejects missing or malformed server configuration", async (t) => {
  const invalidEnvironments = [
    { name: "missing API key", environment: { ...validEnvironment, LLM_API_KEY: "" } },
    { name: "invalid base URL", environment: { ...validEnvironment, LLM_BASE_URL: "not-a-url" } },
    { name: "missing model", environment: { ...validEnvironment, LLM_MODEL: "   " } },
    { name: "port below range", environment: { ...validEnvironment, PORT: "0" } },
    { name: "port above range", environment: { ...validEnvironment, PORT: "65536" } },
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
