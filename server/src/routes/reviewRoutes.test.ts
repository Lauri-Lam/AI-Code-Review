import assert from "node:assert/strict";
import test from "node:test";
import express from "express";
import request from "supertest";
import type { ReviewRequest, ReviewResult } from "@ai-code-review/contracts";
import {
  createReviewRouter,
  type ReviewService,
} from "./reviewRoutes.js";

const validRequest: ReviewRequest = {
  code: "const value = 1;",
  language: "TypeScript",
  reviewType: "All",
};

const validResult: ReviewResult = {
  score: 95,
  summary: "No meaningful issues were found.",
  issues: [],
};

const createTestApp = (reviewService: ReviewService) => {
  const app = express();
  app.use(express.json());
  app.use("/api", createReviewRouter(reviewService));
  return app;
};

test("returns a completed review for a valid request", async () => {
  let receivedRequest: ReviewRequest | undefined;
  const reviewService: ReviewService = async (reviewRequest) => {
    receivedRequest = reviewRequest;
    return validResult;
  };

  const response = await request(createTestApp(reviewService))
    .post("/api/reviews")
    .send(validRequest)
    .expect(200)
    .expect("Content-Type", /json/);

  assert.deepEqual(receivedRequest, validRequest);
  assert.deepEqual(response.body, validResult);
});

test("returns 400 without calling the service for an invalid request", async () => {
  const reviewService: ReviewService = async () => {
    throw new Error("The service must not run for invalid input.");
  };

  const response = await request(createTestApp(reviewService))
    .post("/api/reviews")
    .send({ ...validRequest, code: "   " })
    .expect(400)
    .expect("Content-Type", /json/);

  assert.equal(response.body.error, "Invalid review request");
  assert.ok(response.body.details);
});

test("returns a generic 502 response when the review service fails", async (t) => {
  t.mock.method(console, "error", () => {});
  const reviewService: ReviewService = async () => {
    throw new Error("Provider credentials were rejected.");
  };

  const response = await request(createTestApp(reviewService))
    .post("/api/reviews")
    .send(validRequest)
    .expect(502)
    .expect("Content-Type", /json/);

  assert.deepEqual(response.body, {
    error: "Code review service failed.",
  });
});
