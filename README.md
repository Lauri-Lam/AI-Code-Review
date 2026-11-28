# AI Code Review Application

A full-stack code review application built with Vue, Express, TypeScript, and Zod. A user can submit source code, choose its language and the type of review they want, and receive a structured review containing a score, summary, and list of issues.

## Current Status

This project is a work in progress.

The Vue-to-Express request flow is working, request and response contracts are shared across the workspace, and both sides handle loading, validation, and error states. The backend builds a deterministic review prompt, sends it to Dahl's OpenAI-compatible chat-completions endpoint, parses the assistant response, and validates the result before returning it.

Automated tests cover the client, server, and shared contracts, and the live Express-to-Dahl path has been verified. Complete browser-flow verification, PostgreSQL persistence, final styling, Monaco Editor, and local-LLM support are not complete yet.

## Current Features

- Multiline code input.
- Coding-language selection.
- Review-type selection.
- Client-side checks for missing form values.
- Loading and error states while a review is requested.
- Typed `POST /api/reviews` requests.
- Server-side request validation with Zod.
- Structured review results with a score, summary, and issues.
- Server-side validation of review results.
- Authenticated Dahl chat-completions requests.
- Deterministic code-review prompts with an explicit JSON response contract.
- Shared TypeScript types, Zod schemas, and selector constants.
- Fail-fast server environment validation.
- Consistent JSON error responses from the backend.
- Automated client, server, and shared-contract tests.

## Supported Options

### Languages

- Python
- JavaScript
- TypeScript
- C#
- Java

### Review Types

- All
- Correctness
- Security
- Performance
- Readability

### Issue Severities

- `low`
- `medium`
- `high`
- `critical`

## Tech Stack

### Frontend

- Vue 3
- TypeScript
- Vite
- Native Fetch API
- ESLint, Oxlint, and Prettier

### Backend

- Node.js
- Express 5
- TypeScript
- Zod
- dotenv
- CORS
- tsx

### Shared Contracts

- TypeScript types shared by the client and server
- Zod request and response schemas
- Shared language, review-type, and severity constants

### Planned Integrations

- Dahl inference API for AI-generated reviews
- Per-review input, output, and total token usage in the results UI when reported by the LLM provider
- PostgreSQL for review history and issue persistence
- LM Studio as an optional local-LLM provider
- Monaco Editor for a richer code-editing experience

## Repository Structure

The repository is an npm workspace with three packages and one root lockfile:

```text
AI-Code-Review/
├── client/
│   └── src/
│       ├── components/
│       │   ├── CodeInput.vue
│       │   ├── LangSelector.vue
│       │   ├── ReviewResults.vue
│       │   └── TypeSelector.vue
│       └── App.vue
├── server/
│   └── src/
│       ├── routes/
│       │   └── reviewRoutes.ts
│       ├── services/
│       │   └── reviewService.ts
│       ├── config.ts
│       └── index.ts
├── shared/
│   └── src/
│       ├── index.ts
│       ├── reviewRequest.ts
│       └── reviewResult.ts
├── package.json
└── package-lock.json
```

- `client` contains the Vue frontend.
- `server` contains the Express API and review service.
- `shared` is exposed as `@ai-code-review/contracts` and is consumed by both applications.

## Current Request Flow

```text
User completes the Vue form
        ↓
App.vue sends POST /api/reviews
        ↓
Express parses the JSON request body
        ↓
reviewRequestSchema validates the request
        ↓
reviewService builds the prompt and sends it to Dahl
        ↓
reviewService extracts and parses the assistant message
        ↓
reviewResultSchema validates the parsed review
        ↓
Express returns the structured JSON response
        ↓
ReviewResults.vue renders the result
```

Provider failures, malformed provider responses, invalid assistant JSON, and review-contract violations are rejected by the service and become a generic `502` response at the API boundary.

## Shared Contracts

The `@ai-code-review/contracts` workspace package is the source of truth for data that crosses the client-server boundary.

### Review Request

```ts
type ReviewRequest = {
  code: string;
  language: "Python" | "JavaScript" | "TypeScript" | "C#" | "Java";
  reviewType:
    "All" | "Correctness" | "Security" | "Performance" | "Readability";
};
```

The request schema rejects blank or whitespace-only code and rejects language or review-type values outside the supported lists.

### Review Result

```ts
type ReviewResult = {
  score: number;
  summary: string;
  issues: ReviewIssue[];
};

type ReviewIssue = {
  severity: "low" | "medium" | "high" | "critical";
  title: string;
  explanation: string;
  suggestedFix: string;
  lineNumber: number | null;
};
```

The response schema requires a score between `0` and `100`, non-empty issue text, and a positive integer or `null` for each line number.

## API

### `POST /api/reviews`

Validates a code-review request and returns a structured review.

#### Example Request

```json
{
  "code": "const add = (a, b) => a + b;",
  "language": "JavaScript",
  "reviewType": "All"
}
```

#### Example Success Response

The exact response is generated by the configured model. A valid response has this shape:

```json
{
  "score": 88,
  "summary": "Good enough",
  "issues": [
    {
      "severity": "low",
      "title": "Issues title text",
      "explanation": "explanation",
      "suggestedFix": "suggested fix text",
      "lineNumber": null
    }
  ]
}
```

#### Invalid Request — `400`

```json
{
  "error": "Invalid review request",
  "details": {
    "formErrors": [],
    "fieldErrors": {
      "code": ["Invalid input"]
    }
  }
}
```

The exact contents of `details` depend on which request fields failed validation.

#### Review Service Failure — `502`

```json
{
  "error": "Code review service failed."
}
```

The backend logs the original service error but returns a generic message to the client.

## Environment Variables

### Server

Create `server/.env` from `server/.env.example`. The real `.env` file is ignored by Git.

| Variable        | Required now | Purpose                                                                              |
| --------------- | ------------ | ------------------------------------------------------------------------------------ |
| `PORT`          | No           | Express TCP port. Defaults to `8080` when omitted.                                   |
| `CLIENT_ORIGIN` | No           | Allowed browser origin for CORS. Defaults to `http://localhost:5173`.                 |
| `LLM_API_KEY`   | Yes          | Secret Dahl API key. Keep this on the server only.                                   |
| `LLM_BASE_URL`  | Yes          | Base URL for the inference API. The example uses `https://inference.dahl.global/v1`. |
| `LLM_MODEL`     | Yes          | Model identifier sent to the inference API.                                          |
| `DB_HOST`       | No           | Reserved for the planned PostgreSQL integration.                                     |
| `DB_PORT`       | No           | Reserved for the planned PostgreSQL integration.                                     |
| `DB_USER`       | No           | Reserved for the planned PostgreSQL integration.                                     |
| `DB_PASSWORD`   | No           | Reserved for the planned PostgreSQL integration.                                     |
| `DB_NAME`       | No           | Reserved for the planned PostgreSQL integration.                                     |

The review service uses all three `LLM_*` values to authenticate the Dahl request, select the provider endpoint, and choose the model.

`server/src/config.ts` loads the environment, validates it with Zod, converts `PORT` to a number, and exports a typed configuration object. Invalid required values prevent the server from starting.

Never put the Dahl API key in frontend code, commit it to Git, or include it in logs.

### Client

Create `client/.env` from `client/.env.example` when the API is not running at the local default.

| Variable       | Required | Purpose                                                                                  |
| -------------- | -------- | ---------------------------------------------------------------------------------------- |
| `VITE_API_URL` | No       | Public base URL for the Express API. Defaults to `http://localhost:3000` when not set.   |

Vite embeds `VITE_API_URL` into the browser bundle at build time. It is public configuration and must never contain secrets. Trailing slashes are removed before the application appends `/api/reviews`.

## Running the Project

### Prerequisites

- Node.js `^22.18.0` or `>=24.12.0`
- npm
- A Dahl API key for the current server configuration

PostgreSQL is not required yet because persistence has not been implemented.

### 1. Install Dependencies

From the repository root:

```bash
npm install
```

npm installs all three workspaces and updates the single root `package-lock.json`. Separate installations inside `client`, `server`, and `shared` are unnecessary.

### 2. Create the Environment Files

PowerShell:

```powershell
Copy-Item server/.env.example server/.env
Copy-Item client/.env.example client/.env
```

Bash:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Fill in `LLM_API_KEY`. Review the provided Dahl base URL and model before starting the server. The example files configure the local Vue origin and Express API URL; replace them with the deployed Render URLs in production.

### 3. Start the Backend

Open a terminal in `server`:

```bash
cd server
npm run dev
```

With the example configuration, the API runs at `http://localhost:3000`.

### 4. Start the Frontend

Open another terminal in `client`:

```bash
cd client
npm run dev
```

Vite serves the frontend at `http://localhost:5173` by default. The example `CLIENT_ORIGIN` allows CORS requests from that exact origin.

### 5. Try the Current Flow

Enter code, select a language and review type, and click **Review Code**. The request reaches Express, calls the configured Dahl model, and renders the validated review. A live request consumes tokens allocated to the configured Dahl key.

## Available Commands

### Repository Root

Run these commands from the repository root:

| Command              | Purpose                                     |
| -------------------- | ------------------------------------------- |
| `npm test`           | Run every workspace's automated test suite. |
| `npm run type-check` | Type-check every workspace.                 |

### Client

Run these commands from `client`:

| Command              | Purpose                                                |
| -------------------- | ------------------------------------------------------ |
| `npm run dev`        | Start the Vite development server.                     |
| `npm run build`      | Type-check and build the production client.            |
| `npm run build-only` | Build without running the separate type-check command. |
| `npm test`           | Run the Vitest component and application tests.        |
| `npm run type-check` | Run Vue and TypeScript type checking.                  |
| `npm run lint`       | Run Oxlint and ESLint with automatic fixes.            |
| `npm run format`     | Format the client source with Prettier.                |
| `npm run preview`    | Preview the production build locally.                  |

### Server

Run these commands from `server`:

| Command              | Purpose                                      |
| -------------------- | -------------------------------------------- |
| `npm run dev`        | Start the server in watch mode.              |
| `npm start`          | Start the server once with tsx.              |
| `npm test`           | Run the Node server tests through tsx.       |
| `npm run type-check` | Type-check the server without emitting code. |

### Shared Contracts

Run these commands from `shared`:

| Command              | Purpose                                         |
| -------------------- | ----------------------------------------------- |
| `npm test`           | Run the request and response contract tests.    |
| `npm run type-check` | Type-check the contracts without emitting code. |

## Error Handling

- Missing frontend form values are rejected before the request is sent.
- Invalid request bodies receive a `400` response with Zod validation details.
- Review-service failures receive a generic `502` response.
- Network failures are displayed by the frontend as `Could not complete the review request.`
- Invalid review results cause the service to throw instead of returning malformed data.
- Invalid server environment variables prevent Express from starting.

## Current Limitations

- The Express → Dahl path has been verified live, but the complete browser-driven Vue → Express → Dahl flow has not yet been manually verified.
- Temporary Dahl failures are not retried automatically.
- PostgreSQL is not connected and no data is persisted.
- There is no review-history endpoint or UI.
- The UI has only browser-default styling.
- The code input is a standard `<textarea>`, not Monaco Editor.
- Local-LLM support through LM Studio is only planned.

## V1 — Definition of Done

### Project Setup

- [x] Create Git repository
- [x] Create `client`, `server`, and `shared` workspaces
- [x] Create Vue + TypeScript frontend
- [x] Create Express + TypeScript backend
- [x] Configure `.gitignore`
- [x] Configure and validate environment variables
- [x] Create shared request and response contracts

### Frontend

- [x] Create code input
- [x] Create language selection
- [x] Create review type selection
- [x] Create Review Code button
- [x] Store form values using Vue state
- [x] Send review request to backend
- [x] Show loading state while review is running
- [x] Show errors when a request fails
- [x] Display review result
- [x] Display individual review issues

### Backend

- [x] Start Express server
- [x] Create `POST /api/reviews`
- [x] Receive code, language, and review type
- [x] Validate request body with Zod
- [x] Create review service with a mock result
- [x] Build code-review prompt
- [x] Send request to Dahl API
- [x] Receive AI response
- [x] Parse AI response
- [x] Validate review response with Zod
- [x] Return structured review to frontend

### AI Response Contract

- [x] Include a review score
- [x] Include a review summary
- [x] Include a list of issues
- [x] Include severity for each issue
- [x] Include a title for each issue
- [x] Include an explanation for each issue
- [x] Include a suggested fix for each issue
- [x] Support line numbers when available

### PostgreSQL

- [ ] Connect Express to PostgreSQL
- [ ] Create `reviews` table
- [ ] Create `review_issues` table
- [ ] Save completed reviews
- [ ] Save review issues
- [ ] Create endpoint for review history
- [ ] Display previous reviews in frontend

### Quality and Final V1

- [x] Add automated server tests
- [x] Add automated client tests
- [ ] Test complete Vue → Express → Dahl flow
- [ ] Test database persistence
- [x] Handle invalid review responses
- [x] Handle backend errors
- [ ] Add final UI styling using tailwind, lucide icons and shadcn
- [ ] Add an option to replace Dahl with a local LLM through LM Studio
- [ ] Test the complete application with a local LLM

## Planned Implementation Order

1. Manually test the complete Vue → Express → Dahl flow.
2. Add PostgreSQL persistence and review history.
3. Complete styling and add Monaco Editor.
4. Add optional local-LLM support through LM Studio.
5. Test the complete application with a local LLM.
