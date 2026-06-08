# WeatherHub

[![CI](https://github.com/ylgnerbecton/weather-hub/actions/workflows/ci.yml/badge.svg)](https://github.com/ylgnerbecton/weather-hub/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%3E%3D18-3c873a.svg)](https://nodejs.org)

A production-minded weather forecast app. Search for any city, see the current conditions, a
5-day forecast, and an hour-by-hour forecast. The browser talks to a small Node.js
backend-for-frontend (BFF) that fronts the OpenWeather APIs, so the API key stays on the server,
responses are normalized and cached, and the 3-hour provider forecast is aggregated into clean
daily cards.

This is a focused technical-assessment project. Clear architecture, honest documentation, and a
typed, tested contract between the frontend and backend were prioritized over breadth.

## Dashboard

The React + MUI frontend searches as you type (debounced), shows current weather and a 5-day
forecast, pages through an hourly forecast with cursor pagination, remembers recent searches,
and toggles between Fahrenheit and Celsius. It handles loading, error, and empty states for
every panel and is keyboard accessible.

![WeatherHub dashboard](docs/images/dashboard.png)

Interactive API documentation (Swagger UI) is served by the BFF at `/docs`, generated from the
same Zod schemas used to validate requests.

![Swagger UI](docs/images/swagger.png)

## Architecture overview

The browser never calls OpenWeather directly. A small Express BFF owns the provider integration:
it protects the API key, validates input, normalizes inconsistent provider payloads into a
stable internal contract, aggregates the forecast, caches, and maps every failure to a safe
error shape.

![Architecture](docs/images/architecture.png)

A search becomes a geocoding lookup; selecting a result fetches current weather and the forecast
in parallel (both cached), which the BFF normalizes into a single `WeatherReport`:

![Request flow](docs/images/request-flow.png)

Diagram sources are in [docs/diagrams](docs/diagrams). The deeper rationale is in
[docs/ADR.md](docs/ADR.md) and [ARCHITECTURE.md](ARCHITECTURE.md).

Backend layers (`apps/api/src`):

- `contracts` Zod request and response schemas (also the OpenAPI source).
- `clients` outbound OpenWeather HTTP: timeout, key protection, error mapping.
- `services` use-case logic: normalization, forecast aggregation, pagination, caching.
- `routes` thin HTTP handlers that validate, call a service, and respond.
- `middleware` request logging, centralized error handling, not-found.
- `cache`, `domain`, `utils`, `config`.

Frontend (`apps/web/src`): a typed `api` client and TanStack Query hooks, small presentational
`components`, `hooks` (debounce, recent searches), `utils` (formatters, icon map), and an MUI
`theme` that holds the design tokens.

## Tech stack

- Frontend: React 18, TypeScript (strict), Vite, MUI (Material UI) v6, TanStack Query v5
  (cursor pagination via `useInfiniteQuery`), Inter font.
- Backend (BFF): Node.js, Express, TypeScript (strict), Zod, Swagger UI from
  `@asteasolutions/zod-to-openapi`, pino structured logging, native `fetch` with
  `AbortSignal.timeout`.
- Tests: Vitest, React Testing Library, MSW (frontend and backend), Supertest (backend).
- Tooling: npm workspaces, ESLint (flat config), Prettier, tsup, tsx, GitHub Actions CI.

### Why a Node.js BFF instead of calling OpenWeather from the browser

The assignment is primarily a frontend exercise, but a thin BFF is the production-minded choice:
it keeps the OpenWeather API key off the client, gives the frontend one stable contract instead
of three inconsistent provider payloads, is the right place to aggregate the 3-hour forecast
into 5 days, lets the server cache, and maps provider failures to safe, user-friendly errors.

### Why Vite + React + TypeScript (and MUI)

Vite gives a fast dev loop and a small production build. React with strict TypeScript keeps the
data flow explicit and the provider shapes out of the components. MUI provides an accessible,
consistent component set; all styling goes through the theme tokens and the `sx` prop (no ad-hoc
inline styles), so the design stays centralized. See [the ADR](docs/ADR.md) for why MUI was
chosen over hand-rolled CSS Modules here.

## Configure the OpenWeather API key

WeatherHub uses [OpenWeather](https://openweathermap.org/api). Create a free account and an API
key (the free tier covers the Geocoding, Current Weather, and 5-day/3-hour Forecast APIs used
here). Then create the backend `.env` from the example:

```bash
cp .env.example apps/api/.env
```

Edit `apps/api/.env` and set your key:

```
OPENWEATHER_API_KEY=your_real_key_here
```

Never commit a real key. Only `.env.example` is committed; `.env` is git-ignored. If the key is
missing the server still starts, and weather requests return a clear `MISSING_API_KEY` error
instead of crashing.

## Install

Requires Node 18 or newer. This is an npm workspaces monorepo, so one install covers both apps:

```bash
npm install
```

## Run locally

```bash
npm run dev
```

This starts both apps together: the BFF on http://localhost:3001 and the web app on
http://localhost:5173. Open http://localhost:5173 and search for a city. The interactive API
docs are at http://localhost:3001/docs.

Run them separately if you prefer:

```bash
npm run dev:api    # BFF on http://localhost:3001
npm run dev:web    # web app on http://localhost:5173
```

A `Makefile` wraps the common tasks (`make help` lists them).

## Run with Docker (optional)

A Docker Compose setup is provided as an alternative. It builds the BFF (Node) and serves the
built frontend behind nginx. Set your key in a root `.env` first (the Compose file reads
`OPENWEATHER_API_KEY` from the environment, never a literal):

```bash
echo "OPENWEATHER_API_KEY=your_real_key_here" > .env
docker compose up --build
```

The web app is served on http://localhost:5173 and the BFF on http://localhost:3001. Override
`API_HOST_PORT` or `WEB_HOST_PORT` in `.env` if those ports are in use.

## Run the tests

```bash
npm run test            # all tests (backend then frontend)
npm run test:coverage   # with coverage
```

The backend suite (Vitest + Supertest) drives the Express app in-process and intercepts the
outbound OpenWeather calls with MSW, so it runs fully offline with no real API key. It covers
health and routing, location validation and normalization, the weather endpoint, provider-error
mapping, the forecast aggregation rules (timezone grouping, min/max, representative condition,
edge cases), the TTL cache (including request de-duplication), and hourly cursor pagination
(full traversal without overlap, plus a rejected malformed cursor).

The frontend suite (Vitest + React Testing Library + MSW + jsdom) covers rendering, debounced
search, suggestion rendering, selecting a city (mouse and keyboard), the 5 forecast cards,
loading, error, and empty states, the unit toggle, recent searches, and hourly pagination
(Load more).

See [docs/TESTING.md](docs/TESTING.md) for the full matrix.

## Build

```bash
npm run build      # builds the BFF (tsup -> apps/api/dist) and the web app (vite -> apps/web/dist)
npm run typecheck  # strict tsc across both workspaces
npm run lint       # ESLint across both workspaces
```

## API endpoints

Base URL `http://localhost:3001`. Full interactive docs at `/docs`, machine-readable spec at
`/openapi.json`.

| Method | Path                                                   | Description                                         |
| ------ | ------------------------------------------------------ | --------------------------------------------------- |
| GET    | `/api/health`                                          | Liveness probe                                      |
| GET    | `/api/locations?query=`                                | Search city candidates (geocoding), returns up to 5 |
| GET    | `/api/weather?lat=&lon=&units=`                        | Normalized current weather and a 5-day forecast     |
| GET    | `/api/forecast/hourly?lat=&lon=&units=&limit=&cursor=` | Cursor-paginated 3-hour forecast                    |

`units` is `imperial` (default, Fahrenheit and mph) or `metric` (Celsius and m/s).

### Data flow

```
type a city
  -> GET /api/locations            -> OpenWeather Geocoding
  -> select a candidate
  -> GET /api/weather              -> OpenWeather Current + 5-day/3-hour
  -> normalized WeatherReport      -> React UI (current + 5-day)
  -> GET /api/forecast/hourly      -> cursor pages of the 3-hour series (Load more)
```

### Pagination

`GET /api/forecast/hourly` uses keyset (cursor) pagination ordered by the forecast timestamp.
The BFF fetches the provider's full 3-hour series once (cached), then serves it in pages so the
client can load the hourly forecast incrementally. The response is a generic envelope:

```json
{
  "items": [
    {
      "time": "2026-06-08T15:00:00.000Z",
      "temperature": 78,
      "feelsLike": 80,
      "condition": "Clouds",
      "description": "broken clouds",
      "icon": "cloudy",
      "humidity": 60,
      "windSpeed": 7,
      "precipitationChance": 0.2
    }
  ],
  "nextCursor": "MTc0OTQwMjgwMA",
  "hasMore": true,
  "timezoneOffset": -18000
}
```

Pass `nextCursor` back as `cursor` for the next page; on the last page `hasMore` is `false` and
`nextCursor` is `null`. A malformed cursor returns `400`. The dashboard consumes this with
TanStack Query's `useInfiniteQuery` and a Load more control.

![Hourly pagination](docs/images/hourly-pagination.png)

### Forecast aggregation

OpenWeather's 5-day forecast arrives as ~40 entries in 3-hour steps. The BFF aggregates them
into exactly 5 daily cards with a pure function (`aggregateForecast`):

1. Each entry's timestamp is converted to the location's local date using the timezone offset
   from the provider response (not the server timezone).
2. Entries are grouped by local date; the next 5 days are taken.
3. `minTemp` and `maxTemp` are computed over all entries for the day and rounded.
4. The representative condition and icon come from the entry closest to 12:00 local time; ties
   break toward the earlier entry.
5. The current local day is labelled `Today`, the rest by weekday name.

![Forecast aggregation](docs/images/forecast-aggregation.png)

The edge cases (fewer than 5 days, a timezone that crosses a date boundary, no entry exactly at
noon, a missing icon, decimal temperatures) are covered by unit tests.

### Error handling

The BFF never leaks raw provider errors or stack traces. Every failure maps to a safe shape:

```json
{ "error": { "code": "CITY_NOT_FOUND", "message": "No matching city was found." } }
```

Codes: `VALIDATION_ERROR` (400), `CITY_NOT_FOUND` (404), `RATE_LIMITED` (429),
`WEATHER_PROVIDER_ERROR` (502), `WEATHER_PROVIDER_UNAVAILABLE` (503, also on a 5s provider
timeout), `MISSING_API_KEY` (500), `NOT_FOUND` (404), `INTERNAL_ERROR` (500). The frontend maps
each code to a friendly message and offers a retry on weather failures.

### Accessibility

The search is an ARIA combobox with a labelled input, keyboard navigation (arrow keys, Enter to
select the first or active result, Escape to close) and `aria-activedescendant`. Results are a
real listbox of options. Weather icons carry accessible titles, forecast cards have descriptive
labels, loading and error regions use `aria-live`, semantic landmarks (`aside`, `main`,
`section`) structure the page, and focus styles are preserved. Information is never conveyed by
color alone.

## Known limitations

- The in-memory cache is process-local; it is not shared across multiple BFF instances.
- No persistent storage, no authentication, no server-side rate limiting.
- Weather data depends on a third-party provider; free-plan limits may apply.
- The forecast is derived from the provider's 3-hour entries and aggregated by the app, so a
  daily high or low is an aggregate of those samples, not an official daily extreme.
- Recent searches live in `localStorage` (last 5), so they are per-browser.

## Future improvements

- Replace the in-memory cache with Redis for multi-instance deployments.
- Add server-side rate limiting and a provider abstraction for multiple weather sources.
- Add Playwright end-to-end tests and visual regression on the dashboard.
- Persist the unit preference, add geolocation search, and add saved favorites.
- Add observability (structured request tracing and metrics) and a CDN for the static frontend.

## High-level technical decisions

The condensed list: a BFF to protect the key and own normalization; OpenWeather geocoding rather
than ambiguous free-text city matching; forecast aggregation on the server as a tested pure
function; TanStack Query for all server state with React state only for UI; MUI with theme
tokens for an accessible, consistent UI; keyset pagination only for the one growing collection;
and an in-memory cache scoped to the assessment. The full reasoning, the assumptions made where
the spec was open, and what would change at scale are in [docs/ADR.md](docs/ADR.md).

## License

[MIT](LICENSE)
