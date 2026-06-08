# Testing

WeatherHub is tested through its real boundaries: the backend tests drive the Express app and
intercept the outbound OpenWeather calls; the frontend tests render real components and intercept
the BFF. Both use MSW, so the suites run fully offline with no API key. Tests assert behavior,
not snapshots.

## Run

```bash
npm run test            # backend then frontend
npm run test:coverage   # with coverage
npm run test --workspace apps/api
npm run test --workspace apps/web
```

## Backend (Vitest + Supertest + MSW)

Supertest drives the app built by `createApp(config)`; MSW intercepts `https://api.openweathermap.org`
and returns fixtures. Localhost requests (Supertest to the app) are passed through.

- Health and routing: `/api/health` returns ok; unknown routes return a structured 404.
- Locations: a missing query and a too-short query are rejected (400); a valid query returns
  normalized candidates with a built `id` and `label`; an unmatched query returns `{ items: [] }`.
- Weather: out-of-range coordinates are rejected (400); a valid request returns normalized
  current weather (rounded temperatures, mapped icon) and a 5-day forecast; the `units` parameter
  is honored.
- Provider error mapping: a provider 500 maps to 503 `WEATHER_PROVIDER_UNAVAILABLE`; a provider
  401 maps to `MISSING_API_KEY`; a server with no key configured returns `MISSING_API_KEY`.
- Caching: two identical weather requests trigger exactly one provider forecast call.
- Forecast aggregation (pure unit tests): grouping by local day with min/max and the `Today`
  label; respecting the timezone offset across a date boundary; capping at 5 days; returning
  fewer than 5 when data is short; choosing the entry closest to noon with tie-breaking; and a
  realistic 40-entry, 3-hour series.
- TTL cache: returns a value before expiry, drops it after, de-duplicates concurrent calls, and
  serves a cached value without re-invoking the factory.
- Hourly pagination: the first page reports a cursor and `hasMore`; a full traversal yields every
  entry once with no overlap, in order; a malformed cursor is rejected (400); an out-of-range
  limit is rejected.

## Frontend (Vitest + React Testing Library + MSW + jsdom)

Components render inside the QueryClient and MUI theme providers; MSW intercepts the BFF.

- App: renders the search panel and the empty state; a full flow types, selects a city, shows
  its weather, and records a recent search.
- SearchPanel: typing shows suggestions; clicking an option selects it; Enter selects the first
  result; arrow keys move the active option; an unmatched query shows a friendly message.
- WeatherPanel: empty, loading, and error (with retry) states; current weather plus exactly five
  forecast cards; the unit toggle reports a change.
- ForecastCard: renders the weekday, low and high, an accessible summary, and a titled icon.
- HourlyForecast: loads the first page and then more entries through cursor pagination, ending in
  a No more hours state.
- useRecentSearches: adds to the front, dedupes by id, caps at the maximum, persists across hook
  instances via localStorage, and clears.

## Philosophy

- Test through real boundaries (HTTP for the backend, the DOM for the frontend), mocking only the
  third-party provider.
- Prefer behavior over snapshots. Assertions target what a user or a client sees.
- Keep the pure logic (forecast aggregation, the cache) unit-tested directly, since that is where
  correctness is subtle.
