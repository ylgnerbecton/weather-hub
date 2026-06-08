# Architecture Decision Record

Status: accepted. Context: WeatherHub, a small fullstack weather forecast app (React + MUI
frontend, Node.js + Express BFF over OpenWeather) built as a technical assessment.

## 1. Most important decisions

### A Node.js BFF between the browser and OpenWeather

The single most consequential decision. The frontend never calls OpenWeather. A thin Express
BFF holds the API key (so it never ships in client JavaScript), exposes one stable internal
contract instead of three inconsistent provider payloads, aggregates the 3-hour forecast into 5
daily cards server-side, caches responses, and maps every provider failure to a safe error
shape. A frontend-only app would have leaked the key and pushed provider-specific parsing and
error handling into React components. The cost is one extra process to run, which `npm run dev`
starts alongside the web app.

### Forecast aggregation as a pure, tested function

The provider returns ~40 forecast entries in 3-hour steps; the product needs exactly 5 daily
cards. `aggregateForecast` groups entries by the location's local date (using the provider's
timezone offset, not the server's), computes the rounded min and max over each day's entries,
and picks the representative condition from the entry closest to 12:00 local time (ties break to
the earlier entry). It is pure and deterministic, so its edge cases are unit-tested directly
rather than inferred from an endpoint. This is the part of the spec most likely to be subtly
wrong, so it was isolated and proven.

### MUI with theme tokens, and keyset pagination for the one growing list

The UI uses MUI styled through a central theme and the `sx` prop, never ad-hoc inline styles,
which keeps design tokens in one place and the components accessible by default. The spec
suggested CSS Modules; the owner chose MUI deliberately (see assumptions below). For data
loading, only the hourly forecast is paginated, with keyset (cursor) pagination keyed on the
forecast timestamp and consumed by `useInfiniteQuery` with a Load more control. The bounded
responses (current weather, the fixed 5 daily cards, the short candidate list) are returned
whole, because paginating fixed-size data adds machinery without value.

## 2. Unclear requirements and assumptions

The spec deliberately leaves things open. The assumptions made:

- Styling: the spec suggested CSS Modules and listed "do not use Material UI". The repository
  owner explicitly directed MUI for this build. MUI is used, and the CSS-skills intent is met
  through centralized theme tokens and responsive `sx` layout (flex, grid, breakpoints) rather
  than raw stylesheets. This is the one direct, owner-approved deviation from the written spec.
- Pagination was requested but the domain has no naturally unbounded list. The hourly forecast
  (the provider's full 3-hour series) was chosen as the honest, valuable place to demonstrate
  cursor pagination end to end.
- "Current temperature" granularity: the daily high and low are aggregates of the 3-hour
  samples, since the free forecast endpoint does not provide official daily extremes.
- Missing API key: rather than refusing to boot, the server starts and returns a clear
  `MISSING_API_KEY` error per request, so the app is runnable and the failure is legible.
- Units: imperial by default to match the Fahrenheit reference, with a Celsius toggle added.
- Representative day condition: "closest to noon" was chosen as the rule, with documented
  tie-breaking, because the reference shows a single icon per day and noon is the most
  representative daylight sample.
- Recent searches: stored in `localStorage` (last 5), assumed to be a per-browser convenience,
  not synced state.

## 3. What would change at significant scale

"Significant" here means sustained production traffic served by more than one BFF instance,
possibly across regions, rather than a single process serving an assessment.

- The in-memory cache moves to Redis so it is shared across instances and survives restarts; the
  single-flight de-duplication becomes a distributed lock or short-TTL shared entry.
- Server-side rate limiting is added (per IP and global), plus a circuit breaker around the
  provider to fail fast during an outage.
- A provider abstraction is introduced behind the client interface so a second weather source
  can be a fallback.
- The static frontend is served from a CDN; the BFF runs horizontally behind a load balancer.
- Observability is added: structured request tracing, latency and error metrics, and dashboards.
- A CI/CD pipeline ships both apps; the current GitHub Actions workflow already gates on lint,
  types, tests, and build.

## 4. Deliberately left out

Authentication, any database, server-side persistence of favorites, maps, charts, weather
alerts, geolocation, PWA or offline support, and complex animations. Each is either explicitly
out of scope in the brief or a scale or product concern that would trade correctness and clarity
for unused machinery in a small assessment. Observability and rate limiting were also left out of
this version for the same reason and are listed above as the first things to add.
