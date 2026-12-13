# Inspect - AI Code Review

Inspect is a full-stack AI code-review application built with Vue, Express, TypeScript, and Zod. Users submit a focused code sample and receive a validated score, summary, prioritized issues, suggested fixes, and provider-reported token usage.

- Static site: <https://ai-code-review-9zd9.onrender.com>
- API: <https://ai-code-review-api-3zzs.onrender.com>
- Health check: <https://ai-code-review-api-3zzs.onrender.com/health>

## Status

Version 1 is deployed. The existing end-to-end Vue → Express → Dahl flow is live on Render; the v1 branch adds runtime validation at every trust boundary, request timeouts, JSON-safe errors, code and body-size limits, per-IP rate limiting, optional token-usage reporting, a responsive split workbench, and automated verification across all three workspaces.

## Development Workflow and Attribution

This project was not generated from a single prompt. The initial application was human-led: I designed the project, wrote the early Vue and Express implementation, and used Codex as a tutor and debugging partner while learning the stack.

The transition to agent-led implementation is recorded by commit `1f87f9f` (`project moving on with different workflow now`, November 25, 2026). From that milestone onward, I set the requirements, chose product and architecture directions, reviewed results, and made deployment decisions; Codex took primary responsibility for implementation, refactoring, automated tests, dependency changes, documentation, and verification. That phase includes the expanded test suite, Dahl reliability hardening, CI/CD and Render configuration, health checks, Monaco and token-usage support, public-demo limits, and the v1 interface.

This distinction is included to describe the work honestly: the repository contains substantial human-authored foundation code and later agent-authored production work directed and reviewed by the project owner.

## Features

- Monaco code editor with syntax highlighting for the selected language.
- Responsive Editorial Studio interface built with Tailwind CSS, shadcn-vue-style source components, Reka UI accessibility primitives, and Lucide icons.
- Rounded, keyboard-accessible custom dropdown panels for language and review focus.
- Loading, validation, and error states in the Vue client.
- `POST /api/reviews` endpoint with strict Zod request validation.
- Public-demo guardrails: 20,000-character code limit, 64 KB JSON body limit, and 10 successful reviews per IP every 15 minutes.
- Dahl chat-completions integration with a configurable timeout and bounded capacity retries.
- Strict validation of the model's structured review before it reaches the client.
- Optional per-review input, output, and total token counts reported by Dahl.
- Shared TypeScript types, schemas, and selector constants.
- `GET /health` endpoint for Render health checks.
- Tests for the client, API application, routes, service, configuration, and shared contracts.
- Type checking and linting for every workspace.
- GitHub Actions verification on pushes and pull requests to `main`.

## Supported Values

Languages: Python, JavaScript, TypeScript, C#, and Java.

Review types: All, Correctness, Security, Performance, and Readability.

Issue severities: `low`, `medium`, `high`, and `critical`.

## Architecture

This repository is an npm workspace with one root lockfile:

```text
AI-Code-Review/
|-- .github/workflows/ci.yml
|-- client/
|   |-- components.json
|   `-- src/
|       |-- assets/
|       |-- components/
|       |   `-- ui/
|       |-- lib/
|       `-- App.vue
|-- server/
|   `-- src/
|       |-- middleware/
|       |-- routes/
|       |-- services/
|       |-- app.ts
|       |-- config.ts
|       |-- configParser.ts
|       `-- index.ts
|-- shared/
|   `-- src/
|       |-- reviewRequest.ts
|       `-- reviewResult.ts
|-- package.json
`-- package-lock.json
```

- `client` contains the Vue 3 and Vite frontend.
- `server` contains the Express 5 API and Dahl review service.
- `shared` is exposed as `@ai-code-review/contracts` and is the runtime and compile-time source of truth for data crossing the client-server boundary.

The request flow is:

```text
Vue form
  -> POST /api/reviews
  -> Express body-size and per-IP rate-limit guards
  -> strict shared request validation
  -> review prompt construction
  -> timed Dahl chat-completions request
  -> provider JSON parsing
  -> strict review-content validation and independent usage-metadata validation
  -> client-side validation of the received result
  -> ReviewResults rendering
```

Provider failures, timeouts, malformed responses, invalid assistant JSON, and contract violations become a generic `502` response at the public API boundary. The server logs the original failure for diagnosis without returning provider details to the browser. Dahl `429 Too Many Requests` responses are treated as temporary capacity failures: the server makes at most four attempts, respects a valid `Retry-After` header, and otherwise waits 2, 4, then 8 seconds. All attempts and backoff remain inside the configured provider timeout.

## API

### `GET /health`

Returns `200 OK` when the API process is available:

```json
{
  "status": "ok"
}
```

Use `/health` as the Render health-check path.

### `POST /api/reviews`

Example request:

```json
{
  "code": "const add = (a, b) => a + b;",
  "language": "JavaScript",
  "reviewType": "All"
}
```

Example success response:

```json
{
  "score": 88,
  "summary": "The function is concise, but its inputs are untyped.",
  "tokenUsage": {
    "inputTokens": 124,
    "outputTokens": 73,
    "totalTokens": 197
  },
  "issues": [
    {
      "severity": "low",
      "title": "Implicit parameter types",
      "explanation": "The accepted input types are not documented or enforced.",
      "suggestedFix": "Add explicit parameter and return types.",
      "lineNumber": 1
    }
  ]
}
```

A request must contain exactly `code`, `language`, and `reviewType`. Blank code, code over 20,000 characters, unsupported selector values, and unknown fields receive `400 Bad Request` with validation details.

The public endpoint accepts at most 10 successful reviews from one IP during each fixed 15-minute window. Responses with a `4xx` or `5xx` status do not consume that allowance, so validation errors and provider failures can be retried. Further successful requests receive `429 Too Many Requests` with a JSON error and standard `RateLimit` headers. JSON payloads over 64 KB receive a JSON `413 Payload Too Large` response. The health endpoint is outside the limiter so Render can continue monitoring the service.

The limiter uses in-process memory, which is appropriate for this single-instance portfolio demo. Its counters reset when the service restarts and are not shared across replicas; a production multi-instance deployment would use a shared store such as Redis.

A review result must contain exactly `score`, `summary`, and `issues`, plus optional `tokenUsage`; every issue and token-usage object must contain exactly the documented fields. Text fields are trimmed and must contain non-whitespace content. Scores must be from 0 through 100, line numbers must be positive integers or `null`, and token counts must be non-negative integers.

Token usage comes from Dahl's response envelope, not from assistant-generated review JSON. If Dahl omits usage or returns malformed usage metadata, the valid review still displays and the Token Usage section is omitted.

## Environment Variables

Copy the example files and keep the real files out of Git:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

### Server

| Variable         | Required | Purpose                                                                            |
| ---------------- | -------- | ---------------------------------------------------------------------------------- |
| `PORT`           | No       | Express port. Defaults to `8080`; the example uses `3000`.                         |
| `CLIENT_ORIGIN`  | No       | Exact HTTP(S) browser origin allowed by CORS. Defaults to `http://localhost:5173`. |
| `LLM_API_KEY`    | Yes      | Secret Dahl API key. Keep it on the server only.                                   |
| `LLM_BASE_URL`   | Yes      | HTTP(S) base URL for Dahl's chat-completions API.                                  |
| `LLM_MODEL`      | Yes      | Dahl model identifier.                                                             |
| `LLM_TIMEOUT_MS` | No       | Provider timeout from 1,000 through 120,000 ms. Defaults to `120000`.              |

The server validates the complete configuration before it starts. Never put `LLM_API_KEY` in client code, logs, Git, or a `VITE_*` variable.

### Client

| Variable       | Required | Purpose                                                           |
| -------------- | -------- | ----------------------------------------------------------------- |
| `VITE_API_URL` | No       | Public Express API base URL. Defaults to `http://localhost:3000`. |

Vite embeds `VITE_API_URL` in the browser bundle at build time, so it is public configuration. The client removes trailing slashes before appending `/api/reviews`.

## Local Development

### Requirements

- Node.js 22.23.4 (recorded in `.node-version`; the supported range is Node 22.18 or newer, but below Node 23)
- npm
- A Dahl API key

Install all workspaces from the repository root:

```bash
npm install
```

Start the API in one terminal:

```bash
npm run dev --workspace=server
```

Start the client in another:

```bash
npm run dev --workspace=client
```

The example configuration uses `http://localhost:3000` for the API and `http://localhost:5173` for the client.

## Commands

Run repository-wide commands from the root:

| Command              | Purpose                                                             |
| -------------------- | ------------------------------------------------------------------- |
| `npm test`           | Run every workspace test suite.                                     |
| `npm run type-check` | Type-check every workspace.                                         |
| `npm run lint`       | Lint every workspace.                                               |
| `npm run build`      | Type-check and build the production client.                         |
| `npm run verify`     | Run type checks, tests, lint, and the production build in CI order. |
| `npm start`          | Start the API once.                                                 |

Additional client commands:

| Command                               | Purpose                                   |
| ------------------------------------- | ----------------------------------------- |
| `npm run dev --workspace=client`      | Start Vite development mode.              |
| `npm run preview --workspace=client`  | Preview the production build.             |
| `npm run lint:fix --workspace=client` | Apply supported Oxlint and ESLint fixes.  |
| `npm run format --workspace=client`   | Format client source files with Prettier. |

## CI/CD and Render

GitHub Actions runs `npm ci` followed by `npm run verify` for pushes and pull requests targeting `main`. The workflow uses Node from `.node-version`, read-only repository permissions, immutable action revisions, npm dependency caching, and cancellation of superseded runs.

Recommended Render configuration:

### API web service

- Root directory: repository root
- Build command: `npm ci`
- Start command: `npm start`
- Health-check path: `/health`
- Environment variables: the server variables listed above, with `CLIENT_ORIGIN` set to the deployed static-site origin

### Client static site

- Root directory: repository root
- Build command: `npm ci && npm run build`
- Publish directory: `client/dist`
- Environment variable: `VITE_API_URL` set to the deployed API origin

After GitHub verification succeeds, Render's connected Git branch can deploy the corresponding service automatically. GitHub Actions verifies the code; Render owns the deployment step in this setup.

When a response contract gains an optional field, deploy the backward-compatible client before the API. The new client can accept old API responses without that field, while an old strict client rejects new response fields. After the client deployment finishes, refresh any already-open browser tabs before deploying the API.

## Current Limitations and Roadmap

- The public review endpoint is rate-limited but has no user authentication or account-level quotas.
- Reviews are intentionally ephemeral; there is no database or review-history UI.
- The in-memory limiter is not shared across replicas and resets on process restart.
- Dahl capacity responses are retried automatically, but other provider failures still fail immediately.
- Dahl is the only model provider in v1.
- Monaco provides a desktop-grade editor but contributes most of the client bundle size.
- The initial visual system is dark-only.

Planned order:

1. Add authentication, PostgreSQL persistence, and personal review history.
2. Move rate limits and quotas to a shared Redis-backed store.
3. Lazy-load or further split Monaco and add a light theme.

## Interview Talking Points

- **Shared contracts:** Zod schemas in `shared` are both runtime validators and TypeScript type sources, preventing the client and API from quietly drifting apart.
- **Trust boundaries:** user input is validated before reaching Dahl, model output is treated as untrusted data, and the client validates the API response again before rendering it.
- **Failure design:** provider details stay in server logs while browsers receive stable JSON errors; timeouts prevent upstream requests from hanging indefinitely.
- **Provider metadata:** token usage is read from Dahl's response envelope rather than trusting assistant-generated JSON. A valid review still renders when usage is absent or malformed.
- **Public-demo safety:** layered limits control both request frequency and payload size without interfering with Render health checks.
- **Deployment architecture:** GitHub Actions owns verification, while Render owns deployment of the static client and API service from the verified branch.
- **Intentional tradeoffs:** v1 uses an in-memory limiter and no persistence to keep the portfolio scope focused; the roadmap explains when those choices stop being appropriate.
