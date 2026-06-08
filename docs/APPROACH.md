# Approach

A short narrative of how WeatherHub was built and why, the high-level feedback the assignment
asks for. The deeper trade-offs are in the [ADR](ADR.md) and [ARCHITECTURE](../ARCHITECTURE.md).

## Contract first

The first real decision was to put a small Node.js BFF between the browser and OpenWeather, and
to design its contract before writing UI. OpenWeather returns three differently shaped payloads
(geocoding, current weather, 3-hour forecast), exposes a secret key, and reports errors
inconsistently. Pushing all of that into React would have coupled the UI to a third party and
shipped the key to the browser. Instead the BFF owns the integration and exposes a small, typed
contract: `LocationCandidate`, `WeatherReport`, and a paginated hourly page. Those contracts are
Zod schemas, so the same definitions validate incoming requests and generate the Swagger docs,
which means the documentation cannot drift from the implementation.

## The hard part: forecast aggregation

The provider's 5-day forecast is ~40 entries in 3-hour steps, but the product needs 5 clean
daily cards. This is the logic most likely to be subtly wrong, so it was written as a pure
function and tested on its own. The two details that matter: group entries by the location's
local date using the provider's timezone offset (grouping by server time would put entries on
the wrong day near midnight), and choose each day's representative condition from the entry
closest to noon, with a defined tie-break. Everything else (min/max, rounding, the Today label)
falls out of that.

## Frontend: state where it belongs

TanStack Query owns all server state (location candidates, the weather report, the hourly
pages), which gives caching, loading and error states, and `useInfiniteQuery` for pagination for
free. React state holds only UI concerns: the search text, the selected location, the unit
choice, recent searches, and the active option index for keyboard navigation. Derived values
(formatted temperatures, labels) are computed, never stored. The UI is MUI styled through a
central theme; the search box is a real ARIA combobox with keyboard navigation, and every panel
handles loading, error, and empty states.

## Why MUI here

The brief suggested CSS from scratch; the owner chose MUI for this build. The goal of the CSS
requirement (a polished, responsive, token-driven UI without leaking layout logic into
components) is met through the MUI theme and the `sx` prop rather than raw stylesheets. The
design tokens, breakpoints, and the blue-gradient weather panel all live in the theme, and no
component uses an ad-hoc inline style. This trade-off is recorded in the ADR.

## Testing as part of the build

Both sides are tested through their real boundaries. The backend tests drive the Express app
in-process with Supertest and intercept the outbound OpenWeather calls with MSW, so the suite
runs offline and exercises the actual normalization, aggregation, caching, and error mapping.
The frontend tests render real components and intercept the BFF with MSW, asserting behavior
(typing, selecting, paginating, error and empty states) rather than snapshots.

## With more time

End-to-end tests with Playwright, a persisted unit preference, geolocation search, a Redis cache
for multi-instance deployments, and request tracing and metrics. None of these change the shape
of the app; they are the next layer once the core is proven.
