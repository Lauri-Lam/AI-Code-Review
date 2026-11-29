import { config } from "./config.js";
import { createApp } from "./app.js";
import getResults from "./services/reviewService.js";

const app = createApp(
  config.clientOrigin,
  (request) => getResults(request, config),
);

app.listen(config.port, () => {
  console.log(`Server is running on port ${config.port}`);
});
