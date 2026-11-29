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

export const reviewResultSchema = z.strictObject({
  score: z.number().min(0).max(100),
  summary: nonBlankTextSchema,
  issues: z.array(reviewIssueSchema),
});

export type ReviewResult = z.infer<typeof reviewResultSchema>;
