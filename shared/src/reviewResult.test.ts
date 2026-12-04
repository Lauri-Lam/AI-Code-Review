import assert from "node:assert/strict";
import test from "node:test";
import * as reviewSchemas from "./reviewResult.js";

const { reviewResultSchema } = reviewSchemas;

const validResult = {
  score: 92,
  summary: "The code is clear and mostly correct.",
  issues: [
    {
      severity: "medium",
      title: "Missing input validation",
      explanation: "The function accepts values outside the supported range.",
      suggestedFix: "Validate the value before using it.",
      lineNumber: 4,
    },
  ],
};

test("continues accepting a review without token usage", () => {
  assert.equal(reviewResultSchema.safeParse(validResult).success, true);
});

test("accepts provider-reported token usage", () => {
  const result = reviewResultSchema.safeParse({
    ...validResult,
    tokenUsage: {
      inputTokens: 500,
      outputTokens: 150,
      totalTokens: 650,
    },
  });

  assert.equal(result.success, true);
});

test("rejects invalid token usage", async (t) => {
  const invalidUsageValues = [
    {
      name: "negative input tokens",
      tokenUsage: { inputTokens: -1, outputTokens: 150, totalTokens: 650 },
    },
    {
      name: "fractional output tokens",
      tokenUsage: { inputTokens: 500, outputTokens: 1.5, totalTokens: 650 },
    },
    {
      name: "missing total tokens",
      tokenUsage: { inputTokens: 500, outputTokens: 150 },
    },
    {
      name: "unknown usage field",
      tokenUsage: {
        inputTokens: 500,
        outputTokens: 150,
        totalTokens: 650,
        cachedTokens: 20,
      },
    },
  ];

  for (const { name, tokenUsage } of invalidUsageValues) {
    await t.test(name, () => {
      assert.equal(reviewResultSchema.safeParse({ ...validResult, tokenUsage }).success, false);
    });
  }
});

test("rejects token usage in assistant review content", () => {
  const reviewContentSchema = Reflect.get(reviewSchemas, "reviewContentSchema") as
    typeof reviewResultSchema | undefined;

  assert.ok(reviewContentSchema, "reviewContentSchema must be exported");
  assert.equal(
    reviewContentSchema.safeParse({
      ...validResult,
      tokenUsage: {
        inputTokens: 500,
        outputTokens: 150,
        totalTokens: 650,
      },
    }).success,
    false,
  );
});

test("accepts a review with no issues", () => {
  const result = reviewResultSchema.safeParse({
    ...validResult,
    issues: [],
  });

  assert.equal(result.success, true);
});

test("rejects an empty review summary", () => {
  const result = reviewResultSchema.safeParse({
    ...validResult,
    summary: "",
  });

  assert.equal(result.success, false);
});

test("rejects whitespace-only review text", async (t) => {
  const invalidValues = [
    { name: "summary", result: { ...validResult, summary: "   \n" } },
    {
      name: "issue title",
      result: {
        ...validResult,
        issues: [{ ...validResult.issues[0], title: "   \n" }],
      },
    },
    {
      name: "issue explanation",
      result: {
        ...validResult,
        issues: [{ ...validResult.issues[0], explanation: "   \n" }],
      },
    },
    {
      name: "suggested fix",
      result: {
        ...validResult,
        issues: [{ ...validResult.issues[0], suggestedFix: "   \n" }],
      },
    },
  ];

  for (const { name, result } of invalidValues) {
    await t.test(name, () => {
      assert.equal(reviewResultSchema.safeParse(result).success, false);
    });
  }
});

test("rejects unknown review fields", async (t) => {
  await t.test("top-level field", () => {
    assert.equal(reviewResultSchema.safeParse({ ...validResult, debug: true }).success, false);
  });

  await t.test("issue field", () => {
    const result = reviewResultSchema.safeParse({
      ...validResult,
      issues: [{ ...validResult.issues[0], confidence: 0.9 }],
    });

    assert.equal(result.success, false);
  });
});

test("rejects scores outside the zero-to-one-hundred range", async (t) => {
  for (const score of [-1, 101]) {
    await t.test(`score ${score}`, () => {
      assert.equal(reviewResultSchema.safeParse({ ...validResult, score }).success, false);
    });
  }
});

test("rejects issue values outside the shared contract", async (t) => {
  const invalidIssues = [
    { name: "unsupported severity", change: { severity: "warning" } },
    { name: "empty title", change: { title: "" } },
    { name: "empty explanation", change: { explanation: "" } },
    { name: "empty suggested fix", change: { suggestedFix: "" } },
    { name: "zero line number", change: { lineNumber: 0 } },
    { name: "fractional line number", change: { lineNumber: 1.5 } },
  ];

  for (const { name, change } of invalidIssues) {
    await t.test(name, () => {
      const result = reviewResultSchema.safeParse({
        ...validResult,
        issues: [{ ...validResult.issues[0], ...change }],
      });

      assert.equal(result.success, false);
    });
  }
});

test("accepts null when an issue has no specific line", () => {
  const result = reviewResultSchema.safeParse({
    ...validResult,
    issues: [{ ...validResult.issues[0], lineNumber: null }],
  });

  assert.equal(result.success, true);
});
