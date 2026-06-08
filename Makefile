.DEFAULT_GOAL := help
.PHONY: help install dev dev-api dev-web build test test-api test-web coverage lint format typecheck images up down clean

help:
	@echo "WeatherHub - available commands:"
	@echo "  make install      Install all workspace dependencies"
	@echo "  make dev          Run the BFF and the web app together"
	@echo "  make dev-api      Run only the Node.js BFF"
	@echo "  make dev-web      Run only the React web app"
	@echo "  make build        Build the BFF and the web app"
	@echo "  make test         Run all tests (api and web)"
	@echo "  make test-api     Run the BFF test suite"
	@echo "  make test-web     Run the web test suite"
	@echo "  make coverage     Run all tests with coverage"
	@echo "  make lint         Lint every workspace"
	@echo "  make format       Format the repository with Prettier"
	@echo "  make typecheck    Type-check every workspace"
	@echo "  make images       Render diagrams and capture screenshots into docs/images"
	@echo "  make up           Start the stack with Docker Compose"
	@echo "  make down         Stop the Docker Compose stack"
	@echo "  make clean        Remove build output and coverage"

install:
	npm install

dev:
	npm run dev

dev-api:
	npm run dev:api

dev-web:
	npm run dev:web

build:
	npm run build

test:
	npm run test

test-api:
	npm run test --workspace apps/api

test-web:
	npm run test --workspace apps/web

coverage:
	npm run test:coverage

lint:
	npm run lint

format:
	npm run format

typecheck:
	npm run typecheck

images:
	node scripts/render-diagrams.mjs
	node scripts/capture-screenshots.mjs

up:
	docker compose up -d --build

down:
	docker compose down

clean:
	rm -rf apps/api/dist apps/web/dist apps/api/coverage apps/web/coverage
