# Implementation Plan

The plan for the WeatherHub vertical slice. It prioritizes a typed contract between the frontend
and backend, a correct forecast aggregation, and honest documentation over breadth.

## Goal

Let a user search for any city and see the current weather, a 5-day forecast, and an hourly
forecast. Keep the OpenWeather API key on the server, normalize provider data into one stable
contract, aggregate the 3-hour forecast into 5 daily cards, and surface everything through a
polished, accessible React dashboard that matches the reference design.

## Build order

1. Workspace and tooling: npm workspaces, strict TypeScript, ESLint flat config, Prettier, the
   shared `.env.example`.
2. BFF foundation: Zod-validated config, structured logger, TTL cache, typed errors.
3. BFF contracts and provider client: Zod request and response schemas, the OpenWeather HTTP
   client with timeout, key protection, and status-to-error mapping.
4. BFF services and routes: location search, weather normalization, the pure forecast
   aggregation, hourly keyset pagination, thin routes, centralized error handling.
5. OpenAPI and Swagger UI generated from the Zod contracts.
6. Backend tests against the app with MSW intercepting the provider (Supertest + Vitest).
7. Frontend: MUI theme, typed API client and TanStack Query hooks, the search and weather
   panels, forecast and hourly components, recent searches, unit toggle, loading/error/empty
   states, responsive and accessible layout.
8. Frontend tests (Vitest + React Testing Library + MSW).
9. Diagrams and screenshots, then documentation: README, ARCHITECTURE, ADR, this plan, the
   testing guide, AGENTS, and the AI interaction log.
10. Verification: typecheck, lint, tests, and build across both workspaces; then publish.

## Key design decisions

- A BFF, not a frontend-only app, so the key stays server-side and the frontend consumes one
  contract.
- Forecast aggregation is a pure function (timezone-aware grouping, min/max, representative
  condition closest to noon), tested directly.
- TanStack Query owns server state; React state owns only UI state.
- MUI through theme tokens for an accessible, consistent UI.
- Keyset pagination only for the hourly forecast; bounded data is returned whole.
- In-memory TTL cache with single-flight de-duplication.

## Risks and trade-offs

- Forecast aggregation is the subtlest logic (timezone boundaries, partial current day, no entry
  at noon). Mitigation: isolate it as a pure function and unit-test the edge cases.
- The frontend and backend types must agree. Mitigation: the BFF contract is the source of
  truth; the frontend types mirror it, and tests exercise the real shapes via MSW.
- Provider rate limits and outages. Mitigation: cache, a 5-second timeout, and explicit
  status-to-error mapping with friendly frontend messages and a retry.

## Out of scope (deliberate)

Authentication, a database, server-side favorites, maps, charts, alerts, geolocation, PWA, and
complex animations. The rationale is in the ADR.
