import { Router } from "express";
import {
  reviewRequestSchema,
  type ReviewRequest,
  type ReviewResult,
} from "@ai-code-review/contracts";

export type ReviewService = (
  request: ReviewRequest,
) => Promise<ReviewResult>;

export const createReviewRouter = (
  reviewService: ReviewService,
) => {
  const router = Router();

  router.post("/reviews", async (req, res) => {
    const result = reviewRequestSchema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        error: "Invalid review request",
        details: result.error.flatten(),
      });
    }

    try {
      const response = await reviewService(result.data);
      res.json(response);
    } catch (error) {
      console.error("Code review service failed.", error);
      res.status(502).json({
        error: "Code review service failed.",
      });
    }
  });

  return router;
};
