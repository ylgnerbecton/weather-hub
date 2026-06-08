# AGENTS.md

Operating rules for AI agents and human contributors working in this repository. WeatherHub
is a focused technical-assessment project, a small fullstack vertical slice, not a production
platform service. These rules adapt a stricter house style to that reality and record every
deliberate deviation so a reviewer can see it was a choice, not an oversight.

## What this project is

WeatherHub: a production-minded weather forecast app. A user searches for any city, sees the
current conditions, a 5-day forecast, and a cursor-paginated hourly forecast. The frontend is
React plus TypeScript plus Vite plus MUI plus TanStack Query. The backend is a Node.js plus
Express plus TypeScript backend-for-frontend (BFF) that fronts the OpenWeather APIs, protects
the API key, normalizes responses, aggregates the 3-hour forecast into 5 days, and caches.
The full specification lives in `INSTRUCTIONS.md` and `PROJECT.md` at the repository root (kept
local, not published); that specification is the contract for product behavior and API shape,
except where this file records a deliberate, owner-approved deviation.

## Code quality rules (always apply)

These are non-negotiable in every file and every language.

- No comments, docstrings, or JSDoc. Code is written to read without them.
- No emojis. No em-dash or en-dash characters. Use a plain hyphen, comma, or parentheses. Use
  the ASCII `->` only when a literal arrow is required.
- English-only identifiers. No filler prepositions (`forecastKey`, not `keyForForecast`). No
  fluff prefixes or suffixes (`Enhanced`, `New`, `V2`, `Temp`, `Manager`, `Helper`, `Utils`)
  without real domain meaning. User-facing copy is English to match the reference.
- Booleans use `is`, `has`, `can`, or `should`. Counters end in `Count` or `Total`.
- Acronyms stay uppercase in PascalCase and SCREAMING_SNAKE_CASE (`HTTPStatus`, `API_BASE_URL`,
  `BFF`) and lowercase in camelCase identifiers.
- No magic numbers, no hardcoded URLs, paths, timeouts, or limits in logic. Backend runtime
  configuration is validated in `apps/api/src/config/env.ts` (Zod over environment variables).
  Frontend constants (debounce, page size, base URL) live in `apps/web/src/config.ts`. Domain
  constants live in `apps/api/src/domain`.
- Enumerations use string-literal unions or `as const` tuples, never loose string constants.
- No placeholder markers (`TODO`, `FIXME`, `HACK`, `XXX`) in committed code.
- No dead code, no unused imports, no commented-out code.
- No `console.log` or `debugger` in application code. The dev tooling under `scripts/`
  (diagram rendering, screenshot capture) logs progress through `console` intentionally; that
  is its output, and `scripts/` is excluded from the application lint config.
- No `any` in TypeScript. Every function has an explicit return type. Every nullable value is
  handled explicitly (the backend uses `noUncheckedIndexedAccess` and `strict`).
- All imports at module top. Type-only imports use `import type` (`verbatimModuleSyntax`).
- External input is validated with Zod (backend request queries and provider responses) or
  typed parsing (frontend recent-searches in localStorage).
- The OpenWeather API key never reaches the browser and is never logged.
- Commits follow Conventional Commits. One logical change per commit.

## Architecture rules

- Layered BFF (`apps/api/src`): `contracts` (Zod request and response schemas, the OpenAPI
  source), `clients` (outbound OpenWeather HTTP with timeout, key protection, and error
  mapping), `services` (use-case logic: normalization, aggregation, pagination, caching),
  `routes` (thin handlers that validate, call a service, and respond), `middleware` (request
  logging, centralized error handling, not-found), `cache`, `domain`, `utils`, `config`.
- Route handlers stay thin. They parse the query with a Zod schema, call one service, and send
  the result. No provider shapes and no business logic live in routes.
- The frontend never calls OpenWeather directly. It consumes the stable internal contract.
- Server state lives in TanStack Query (`apps/web/src/api/queries.ts`). React `useState` holds
  only UI state (search text, selected location, units, recent searches, active option index).
  Derived values are computed, never duplicated into state.
- Provider payloads are normalized into internal types at the service boundary. Raw OpenWeather
  shapes never leave the client layer.

## Deliberate deviations (reasoned, owner-approved)

- The frontend uses MUI (Material UI). The specification suggested CSS Modules or plain CSS;
  the repository owner explicitly chose MUI for an accessible, consistent component set.
  Styling goes through the MUI theme tokens (`apps/web/src/theme.ts`) and the `sx` prop, never
  ad-hoc `style={{...}}` attributes, so the design-token and responsive-layout intent is
  preserved. The per-component `.module.css` files from the spec's tree are replaced by the
  theme.
- Pagination is applied only where a collection grows: `GET /api/forecast/hourly` uses keyset
  (cursor) pagination with an `{ items, nextCursor, hasMore }` envelope. The bounded responses
  (current weather, the fixed 5 daily cards, the short geocoding candidate list) are returned
  whole, because paginating fixed-size data adds machinery without value.
- The BFF publishes interactive Swagger UI at `/docs`, generated from the same Zod contracts
  used for request validation, so the documentation cannot drift from the implementation.
- No authentication and no database. Both are out of scope per the brief. CORS is restricted to
  the configured web origin (no wildcard).
- The cache is an in-memory TTL map, process-local. This is correct for the assessment and
  documented as the first thing to replace (shared cache) at multi-instance scale.

## Working agreement

- Read `INSTRUCTIONS.md` and `PROJECT.md` before changing behavior.
- Run validation after changes: `npm run typecheck`, `npm run lint`, `npm run test`,
  `npm run build`. Regenerate docs images with `make images` only when the UI or API surface
  changes.
- Never claim tests pass without running them. Keep the README, ADR, and AI interaction log
  truthful and current.
