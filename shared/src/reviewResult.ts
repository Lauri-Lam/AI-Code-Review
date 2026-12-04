import { z } from "zod";

export const ISSUE_SEVERITIES = ["low", "medium", "high", "critical"] as const;

export type IssueSeverity = (typeof ISSUE_SEVERITIES)[number];

const nonBlankTextSchema = z.string().trim().min(1);

export const reviewIssueSchema = z.strictObject({
  severity: z.enum(ISSUE_SEVERITIES),
  title: nonBlankTextSchema,
  explanation: nonBlankTextSchema,
  suggestedFix: nonBlankTextSchema,
  lineNumber: z.number().int().positive().nullable(),
});

export type ReviewIssue = z.infer<typeof reviewIssueSchema>;

export const reviewContentSchema = z.strictObject({
  score: z.number().min(0).max(100),
  summary: nonBlankTextSchema,
  issues: z.array(reviewIssueSchema),
});

export type ReviewContent = z.infer<typeof reviewContentSchema>;

export const tokenUsageSchema = z.strictObject({
  inputTokens: z.number().int().nonnegative(),
  outputTokens: z.number().int().nonnegative(),
  totalTokens: z.number().int().nonnegative(),
});

export type TokenUsage = z.infer<typeof tokenUsageSchema>;

export const reviewResultSchema = reviewContentSchema.extend({
  tokenUsage: tokenUsageSchema.optional(),
});

export type ReviewResult = z.infer<typeof reviewResultSchema>;
