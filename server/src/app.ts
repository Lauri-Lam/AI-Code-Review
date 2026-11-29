import express from "express";
import cors from "cors";
import { createHealthRouter } from "./routes/healthRoutes.js";
import {
  createReviewRouter,
  type ReviewService,
} from "./routes/reviewRoutes.js";

export const createApp = (
  clientOrigin: string,
  reviewService: ReviewService,
) => {
  const app = express();
  app.use(express.json());
  app.use(cors({ origin: clientOrigin }));
  app.use(createHealthRouter());
  app.use("/api", createReviewRouter(reviewService));
  return app;
};
