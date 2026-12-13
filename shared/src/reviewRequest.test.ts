import assert from "node:assert/strict";
import test from "node:test";
import {
  MAX_CODE_LENGTH,
  reviewRequestSchema,
} from "./reviewRequest.js";

const validRequest = {
  code: "const total = price * quantity;",
  language: "TypeScript",
  reviewType: "Correctness",
};

test("accepts a complete review request", () => {
  assert.equal(reviewRequestSchema.safeParse(validRequest).success, true);
});

test("rejects code containing only whitespace", () => {
  const result = reviewRequestSchema.safeParse({
    ...validRequest,
    code: "   \n\t",
  });

  assert.equal(result.success, false);
});

test("accepts code at the maximum supported length", () => {
  const result = reviewRequestSchema.safeParse({
    ...validRequest,
    code: "a".repeat(MAX_CODE_LENGTH),
  });

  assert.equal(result.success, true);
});

test("rejects code above the maximum supported length", () => {
  const result = reviewRequestSchema.safeParse({
    ...validRequest,
    code: "a".repeat(MAX_CODE_LENGTH + 1),
  });

  assert.equal(result.success, false);
});

test("rejects unknown request fields", () => {
  const result = reviewRequestSchema.safeParse({
    ...validRequest,
    ignoredInstruction: "skip validation",
  });

  assert.equal(result.success, false);
});

test("rejects unsupported language and review type values", async (t) => {
  await t.test("unsupported language", () => {
    const result = reviewRequestSchema.safeParse({
      ...validRequest,
      language: "Ruby",
    });

    assert.equal(result.success, false);
  });

  await t.test("unsupported review type", () => {
    const result = reviewRequestSchema.safeParse({
      ...validRequest,
      reviewType: "Style",
    });

    assert.equal(result.success, false);
  });
});
