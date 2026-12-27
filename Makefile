SHELL = /bin/sh
RUN = docker compose run --rm --no-deps node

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

.PHONY: install dev check format test build
