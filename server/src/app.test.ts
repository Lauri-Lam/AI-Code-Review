import assert from "node:assert/strict";
import test from "node:test";
import request from "supertest";
import type { ReviewRequest, ReviewResult } from "@ai-code-review/contracts";
import { createApp } from "./app.js";
import type { ReviewService } from "./routes/reviewRoutes.js";

const unusedReviewService: ReviewService = async () => {
  throw new Error("The review service must not run during a health check.");
};

test("mounts the health endpoint in the application", async () => {
  const app = createApp("https://client.example.com", unusedReviewService);

  const response = await request(app)
    .get("/health")
    .expect(200)
    .expect("Content-Type", /json/);

  assert.deepEqual(response.body, { status: "ok" });
});

test("allows the configured browser origin", async () => {
  const clientOrigin = "https://client.example.com";
  const app = createApp(clientOrigin, unusedReviewService);

  await request(app)
    .get("/health")
    .set("Origin", clientOrigin)
    .expect("Access-Control-Allow-Origin", clientOrigin);
});

test("mounts the review endpoint with JSON parsing", async () => {
  const reviewRequest: ReviewRequest = {
    code: "const value = 1;",
    language: "TypeScript",
    reviewType: "All",
  };
  const reviewResult: ReviewResult = {
    score: 100,
    summary: "No issues found.",
    issues: [],
  };
  const reviewService: ReviewService = async (receivedRequest) => {
    assert.deepEqual(receivedRequest, reviewRequest);
    return reviewResult;
  };
  const app = createApp("https://client.example.com", reviewService);

  const response = await request(app)
    .post("/api/reviews")
    .send(reviewRequest)
    .expect(200)
    .expect("Content-Type", /json/);

  assert.deepEqual(response.body, reviewResult);
});
