# social-frontend

[![CI](https://github.com/ekoz2636/social-frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/ekoz2636/social-frontend/actions/workflows/ci.yml)

The web client of a small social network: sign-up and login, profiles with privacy settings, dialogs, message search and real-time chat. The API is a separate Laravel application, [social](https://github.com/ekoz2636/social).

**Stack:** React 19, TypeScript, TanStack Query, React Router, Laravel Echo, Vite, Vitest, Playwright.

![A dialog between two users](docs/images/chat.png)

![A user profile](docs/images/profile.png)

## Key decisions

- **API types are generated, not written by hand.** The backend exports an OpenAPI schema, and the types in `src/api/schema.d.ts` are built from it. CI fails if the types do not match the copy of the schema in this repository.
- **One source of server data.** TanStack Query holds everything that comes from the API. A message received over WebSocket is added to the same cache as the loaded ones, so the chat has no second copy of the state.
- **Lists that move while you scroll.** New messages shift the offsets, so the next part can repeat items that are already loaded. The client counts the offset from the loaded items and drops the repeats (`src/api/chunks.ts`).
- **An expired CSRF token is not the user's problem.** The client gets a new token and repeats the request once (`src/api/client.ts`).
- **Two levels of tests.** Vitest covers components and data logic; Playwright goes through the main scenarios in a browser against the real backend, including message delivery without a reload.

Built in December 2026 with Claude Code. It replaced the Vue interface that used to be part of the `social` repository; the history of the whole project is in [its README](https://github.com/ekoz2636/social#how-it-was-built).

## Running

Clone this repository and `social` into the same directory and start the backend first.

Node.js is not needed on the host, all commands run in a container.

- `make install`: install the packages
- `make dev`: development server with hot reload at http://social.local:5173
- `make build`: build into `dist/`, nginx of the backend serves it at https://social.local
- `make check`: types, linter, formatting and tests
- `make format`: fix the formatting
- `make e2e`: Playwright scenarios against the build in `dist/`; run `make e2e-up` in the backend first. They use their own database. The report with traces of failures is in `playwright-report/`
- `make api-sync`: copy the OpenAPI schema from the backend (`BACKEND_DIR`, `../social` by default) and regenerate `src/api/schema.d.ts`
- `make api-check`: fail if the copy of the schema or the types are out of date

The linter limits the cyclomatic complexity of a function to 10 and the nesting of blocks to 5, as in the backend. `tools/lint-probe` checks that the limits work.
