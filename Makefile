SHELL = /bin/sh
RUN = docker compose run --rm --no-deps node
BACKEND_DIR ?= ../social

install:
	@$(RUN) npm ci

dev:
	@docker compose run --rm --no-deps -p 127.0.0.1:5173:5173 node npm run dev

check:
	@$(RUN) npm run check

format:
	@$(RUN) npm run format

test:
	@$(RUN) npm run test

build:
	@$(RUN) npm run build

api-sync:
	@cp $(BACKEND_DIR)/docs/openapi.json openapi/api.json
	@$(RUN) npm run api:generate

api-check:
	@cmp $(BACKEND_DIR)/docs/openapi.json openapi/api.json
	@$(RUN) npm run api:check

e2e:
	@$(MAKE) --no-print-directory -C $(BACKEND_DIR) e2e-reset
	@docker compose run --rm --no-deps playwright npx --no-install playwright test

.PHONY: install dev check format test build api-sync api-check e2e
