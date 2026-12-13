import assert from "node:assert/strict";
import test from "node:test";
import express from "express";
import request from "supertest";
import { createReviewRateLimiter } from "./reviewRateLimiter.js";

test("limits review requests with a JSON response and standard headers", async () => {
  const app = express();
  app.set("trust proxy", 1);
  app.use(createReviewRateLimiter({ limit: 2, windowMs: 60_000 }));
  app.post("/reviews", (_req, res) => res.json({ status: "ok" }));

  await request(app)
    .post("/reviews")
    .set("X-Forwarded-For", "203.0.113.10")
    .expect(200);
  await request(app)
    .post("/reviews")
    .set("X-Forwarded-For", "203.0.113.10")
    .expect(200);

  const response = await request(app)
    .post("/reviews")
    .set("X-Forwarded-For", "203.0.113.10")
    .expect(429)
    .expect("Content-Type", /json/);

  assert.deepEqual(response.body, {
    error: "Too many review requests. Please try again later.",
  });
  const rateLimitHeader = response.headers.ratelimit;
  assert.ok(rateLimitHeader);
  assert.match(rateLimitHeader, /limit=2/);
});

test("does not count failed reviews toward the request limit", async () => {
  const app = express();
  app.set("trust proxy", 1);
  app.use(createReviewRateLimiter({ limit: 2, windowMs: 60_000 }));
  app.post("/reviews", (req, res) => {
    if (req.query.fail === "true") {
      res.status(502).json({ error: "Review failed." });
      return;
    }

    res.json({ status: "ok" });
  });

  const clientIp = "203.0.113.11";

  await request(app)
    .post("/reviews?fail=true")
    .set("X-Forwarded-For", clientIp)
    .expect(502);
  await request(app)
    .post("/reviews")
    .set("X-Forwarded-For", clientIp)
    .expect(200);
  await request(app)
    .post("/reviews")
    .set("X-Forwarded-For", clientIp)
    .expect(200);
  await request(app)
    .post("/reviews")
    .set("X-Forwarded-For", clientIp)
    .expect(429);
});
