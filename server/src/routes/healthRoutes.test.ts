import assert from "node:assert/strict";
import test from "node:test";
import express from "express";
import request from "supertest";
import { createHealthRouter } from "./healthRoutes.js";

test("returns a successful health response", async () => {
  const app = express();
  app.use(createHealthRouter());

  const response = await request(app)
    .get("/health")
    .expect(200)
    .expect("Content-Type", /json/);

  assert.deepEqual(response.body, { status: "ok" });
});
