# Architecture

WeatherHub is a small fullstack app: a React + MUI single-page frontend and a Node.js + Express
backend-for-frontend (BFF) over the OpenWeather APIs.

## System diagram

```
Browser
  -> React / Vite / MUI web app
  -> Node.js / Express BFF
  -> OpenWeather APIs (Geocoding, Current Weather, 5-day/3-hour Forecast)
```

The browser only ever talks to the BFF. The BFF is the only component that holds the OpenWeather
API key and the only component that understands provider payloads. Rendered diagrams (with
sources) are in [docs/diagrams](docs/diagrams) and embedded in the [README](README.md).

## Data flow

```
Search query
  -> GET /api/locations         -> OpenWeather Geocoding (up to 5 candidates)
  -> user selects a location
  -> GET /api/weather           -> OpenWeather Current + 5-day/3-hour (fetched in parallel)
  -> BFF normalizes + aggregates -> WeatherReport (current + 5 daily cards)
  -> React UI renders
  -> GET /api/forecast/hourly   -> cursor pages of the 3-hour series (Load more)
```

Local UI state (search text, selected location, units, recent searches, active option index)
lives in React. Server state (location candidates, the weather report, hourly pages) lives in
TanStack Query. Derived values are computed, never duplicated into state.

## Backend layers

The BFF is layered so each concern has one home and the dependencies point inward.

- `contracts` Zod schemas for requests and responses. These double as the OpenAPI source, so the
  Swagger docs at `/docs` cannot drift from validation.
- `clients` the OpenWeather HTTP client: builds URLs (key added here, never logged), enforces a
  5-second timeout with `AbortSignal.timeout`, validates provider responses with Zod, and maps
  provider status codes to typed `ApiError`s.
- `services` use-case logic: `LocationService` (geocoding + normalization) and `WeatherService`
  (current + forecast normalization, the pure `aggregateForecast`, and hourly keyset pagination),
  both reading through the TTL cache.
- `routes` thin handlers: parse the query with a Zod schema, call one service, send the result.
- `middleware` request logging, a single error handler that formats every `ApiError` and
  `ZodError`, and a JSON not-found handler.
- `cache` an in-memory TTL map with single-flight de-duplication so concurrent identical requests
  share one provider call.

## Key decisions

- A BFF instead of a frontend-only app: hides the API key, gives the client one stable contract,
  centralizes normalization, aggregation, caching, and error handling.
- OpenWeather geocoding instead of relying on the weather endpoint's ambiguous city matching, so
  the user picks a precise location (with state and country) before any weather is fetched.
- Forecast aggregation on the backend, as a pure, unit-tested function.
- TanStack Query for all server state (caching, loading and error states, `useInfiniteQuery` for
  pagination); React state only for UI.
- MUI with centralized theme tokens for an accessible, consistent UI, styled through `sx`.
- Keyset (cursor) pagination only for the hourly forecast, the one collection that grows.
- An in-memory TTL cache scoped to the assessment.

## Trade-offs

- BFF. Pros: hides the key, normalizes data, centralizes errors, enables caching. Cons: one more
  process to run and more code than a frontend-only app.
- TanStack Query. Pros: clean server-state caching, loading and error handling, retry, infinite
  queries. Cons: an extra dependency and a mental model to learn.
- MUI. Pros: accessible components, fast to a polished, consistent UI, theme-driven design
  tokens. Cons: a larger bundle than hand-rolled CSS, and the assignment's CSS-from-scratch
  intent is met through the theme rather than raw stylesheets (recorded in the ADR).
- In-memory cache. Pros: zero infrastructure, correct for a single instance. Cons: process-local;
  not shared across instances.

## Failure handling

Every failure path maps to a safe, typed error and a friendly frontend message: city not found,
provider unavailable or timed out (5s), invalid or missing API key, provider rate limit,
malformed provider response, and network failure from the browser to the BFF. Raw provider
errors and stack traces are never returned to the client.

## Scalability notes

At assessment scale a single BFF with an in-memory cache is more than enough. If usage grew
significantly (sustained traffic across multiple instances or regions), the path is: move the
cache to Redis so it is shared and survives restarts; add server-side rate limiting and a small
queue or circuit breaker around the provider; introduce a provider abstraction with a fallback
source; serve the static frontend from a CDN and deploy the BFF horizontally behind a load
balancer; and add observability (request tracing and metrics) plus a CI/CD pipeline. None of
these are needed now, and adding them early would trade clarity for unused machinery. The full
discussion is in [docs/ADR.md](docs/ADR.md).
