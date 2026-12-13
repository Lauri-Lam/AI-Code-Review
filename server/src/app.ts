import express, { type ErrorRequestHandler } from "express";
import cors from "cors";
import { createReviewRateLimiter } from "./middleware/reviewRateLimiter.js";
import { createHealthRouter } from "./routes/healthRoutes.js";
import {
  createReviewRouter,
  type ReviewService,
} from "./routes/reviewRoutes.js";

const handlePayloadTooLarge: ErrorRequestHandler = (
  error,
  _request,
  response,
  next,
) => {
  if (
    typeof error === "object" &&
    error !== null &&
    "type" in error &&
    error.type === "entity.too.large"
  ) {
    response.status(413).json({
      error: "Review request is too large.",
    });
    return;
  }

  next(error);
};

export const createApp = (
  clientOrigin: string,
  reviewService: ReviewService,
) => {
  const app = express();
  app.set("trust proxy", 1);
  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: "64kb" }));
  app.use(createHealthRouter());
  app.post("/api/reviews", createReviewRateLimiter());
  app.use("/api", createReviewRouter(reviewService));
  app.use(handlePayloadTooLarge);
  return app;
};
