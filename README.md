# social-frontend

React SPA of the social network. The backend is the neighbour repository `social`: clone both into the same directory and start the backend first.

Node.js is not needed on the host, all commands run in a container.

- `make install`: install the packages
- `make dev`: development server with hot reload at http://social.local:5173
- `make build`: build into `dist/`, nginx of the backend serves it at https://social.local:8444
- `make check`: types, linter, formatting and tests
- `make format`: fix the formatting
- `make e2e`: Playwright scenarios against the build in `dist/`; run `make e2e-up` in the backend first. They use their own database. The report with traces of failures is in `playwright-report/`
- `make api-sync`: copy the OpenAPI schema from the backend (`BACKEND_DIR`, `../social` by default) and regenerate `src/api/schema.d.ts`
- `make api-check`: fail if the copy of the schema or the types are out of date

The linter limits the cyclomatic complexity of a function to 10 and the nesting of blocks to 5, as in the backend. `tools/lint-probe` checks that the limits work.
