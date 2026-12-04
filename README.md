# AI Code Review

A full-stack code-review application built with Vue, Express, TypeScript, and Zod. Users submit source code, select its language and a review type, and receive an AI-generated score, summary, and structured list of issues.

- Static site: <https://ai-code-review-9zd9.onrender.com>
- API: <https://ai-code-review-api-3zzs.onrender.com>
- Health check: <https://ai-code-review-api-3zzs.onrender.com/health>

## Status

The end-to-end Vue to Express to Dahl flow is deployed and has been verified on Render. Dahl is the only supported model provider. The application validates requests and responses at runtime, limits provider request duration, handles JSON and non-JSON failures, reports provider token usage when available, and has automated tests across all three workspaces.

Persistence, review history, abuse protection, automatic retries, and final styling are not implemented yet.

## Features

- Monaco code editor with syntax highlighting for the selected language.
- Loading, validation, and error states in the Vue client.
- `POST /api/reviews` endpoint with strict Zod request validation.
- Dahl chat-completions integration with a configurable timeout.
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
|   `-- src/
|       |-- components/
|       `-- App.vue
|-- server/
|   `-- src/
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
  -> Express JSON parsing and strict request validation
  -> review prompt construction
  -> timed Dahl chat-completions request
  -> provider JSON parsing
  -> strict review-content validation and independent usage-metadata validation
  -> client-side validation of the received result
  -> ReviewResults rendering
```

Provider failures, timeouts, malformed responses, invalid assistant JSON, and contract violations become a generic `502` response at the public API boundary. The server logs the original failure for diagnosis without returning provider details to the browser.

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

A request must contain exactly `code`, `language`, and `reviewType`. Blank code, unsupported selector values, and unknown fields receive `400 Bad Request` with validation details.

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
| `LLM_TIMEOUT_MS` | No       | Provider timeout from 1,000 through 120,000 ms. Defaults to `30000`.               |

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

- The public review endpoint has no authentication, quota enforcement, or rate limiting.
- Temporary Dahl failures are not retried automatically.
- Reviews are not persisted and there is no review-history UI.
- The UI still has minimal styling beyond the Monaco code editor.

Planned order:

1. Add abuse protection before wider public use.
2. Add PostgreSQL persistence and review history.
3. Add carefully bounded retries for temporary Dahl failures.
4. Complete the visual design and responsive styling.
