import { rateLimit } from "express-rate-limit";

type ReviewRateLimiterOptions = {
  limit?: number;
  windowMs?: number;
};

export const createReviewRateLimiter = ({
  limit = 10,
  windowMs = 15 * 60 * 1000,
}: ReviewRateLimiterOptions = {}) =>
  rateLimit({
    windowMs,
    limit,
    skipFailedRequests: true,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (_request, response) => {
      response.status(429).json({
        error: "Too many review requests. Please try again later.",
      });
    },
  });
