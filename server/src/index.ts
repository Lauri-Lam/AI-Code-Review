import { config } from "./config.js";
import express from "express";
import cors from "cors";
import { createReviewRouter } from "./routes/reviewRoutes.js";
import getResults from "./services/reviewService.js";

const app = express();
app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
  }),
);
app.use(
  "/api",
  createReviewRouter((request) => getResults(request, config)),
);

app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});
