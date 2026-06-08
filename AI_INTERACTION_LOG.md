# AI Interaction Log

WeatherHub was built in a single session with an AI coding agent (Claude, via Claude Code). This
log records the meaningful prompts, what the agent produced, the corrections that were actually
needed, and an honest reflection. Every correction below is a problem that genuinely came up
during the build and was fixed.

## Initial prompt

Summarized: build WeatherHub per the detailed `INSTRUCTIONS.md` and `PROJECT.md`, a weather
forecast app where a user searches any city and sees current conditions and a 5-day forecast,
styled to match a reference image. Stack: React + TypeScript + Vite frontend and a Node.js +
Express BFF over OpenWeather, with Vitest + React Testing Library + MSW + Supertest. Additional
direction: use MUI, include real pagination, full tests and guarantees, a worthy README with
Swagger and frontend screenshots, an Architecture Decision Record, this AI interaction log,
follow best practices throughout, do not publish `INSTRUCTIONS.md` or `PROJECT.md`, and publish
the result as a public GitHub repository. A sibling project, `telemetry-hub`, was given as the
reference for conventions and quality bar.

## Phase 1: planning and reconciling the spec

The agent studied `telemetry-hub` to match its structure and quality bar (AGENTS, ADR, AI log,
README with diagrams and screenshots, MIT license, CI) and confirmed the local toolchain (Node,
the GitHub CLI auth, mermaid-cli, a system Chrome, jq). It then resolved the one real conflict in
the brief: `INSTRUCTIONS.md` listed "do not use Material UI" and suggested CSS Modules, while the
prompt explicitly asked for MUI. The agent treated the explicit, owner-given direction as
authoritative, chose MUI, and recorded it as a deliberate, documented deviation in `AGENTS.md`
and the ADR, keeping styling in theme tokens and the `sx` prop so the design-token intent of the
CSS requirement is still met.

It also resolved where pagination belongs. The weather domain has no naturally unbounded list, so
paginating the current weather or the fixed 5 daily cards would be pagination theater. The agent
chose the hourly forecast (the provider's full 3-hour series) as the honest surface for keyset
(cursor) pagination, consumed on the frontend with `useInfiniteQuery` and a Load more control.

## Phase 2 and 3: the BFF

The agent generated the layered Express BFF (config, contracts, OpenWeather client, services,
routes, middleware, TTL cache) with Zod validation, a pure `aggregateForecast`, keyset
pagination, and Swagger UI generated from the Zod contracts. Decisions it made and then verified:
the API key is added only in the client and never logged; the provider call has a 5-second
timeout; provider status codes map to typed errors; and a missing key returns a clear error
rather than crashing the server.

## Phase 4: backend tests, and a real integration check

The agent wrote 28 backend tests driving the app with Supertest while MSW intercepted the
outbound OpenWeather calls. A subtle point it had to get right: MSW with `onUnhandledRequest:
'error'` would have failed Supertest's own localhost requests to the app, so the agent configured
the handler to pass through `127.0.0.1` and `localhost` and only error on unexpected external
calls. Running the server live against the real OpenWeather host with a dummy key confirmed the
end-to-end error path: the provider returned 401 and the BFF correctly mapped it to
`MISSING_API_KEY`.

## Phase 5: the frontend

The agent built the React + MUI dashboard: a typed API client with friendly error mapping,
TanStack Query hooks, an ARIA combobox search with keyboard navigation, current weather, the
5-day forecast, the paginated hourly forecast, recent searches, a unit toggle, and loading,
error, and empty states. It wrote 18 frontend tests (React Testing Library + MSW) covering the
full search-to-weather flow, pagination, accessibility names, and the recent-searches hook. All
46 tests pass; typecheck, lint, and both production builds are clean.

## Corrections made during the build

- npm audit reported critical advisories in the test toolchain (the Vitest UI server and Vite
  dev server, neither used in headless CI). The agent confirmed they were dev-only, then cleared
  them properly by upgrading to Vitest 4 and Vite 7 rather than shipping known-critical
  dependencies. Final audit: zero vulnerabilities.
- After an incremental dependency install, `tsx` failed at runtime with an esbuild host/binary
  version mismatch (0.28.0 host versus a 0.27.7 platform binary) introduced by npm's deduping of
  esbuild's platform packages. The agent fixed it with a clean reinstall to produce an internally
  consistent lockfile, and made the screenshot script run the compiled BFF (`node dist`) instead
  of `tsx`, so docs generation does not depend on the dev runner at all.
- The dashboard screenshot needs a populated UI, which a plain headless-Chrome URL screenshot
  cannot produce. The agent wrote a capture script that serves the built frontend against a small
  fixture API and drives Chrome with puppeteer-core (using the system Chrome, no download) to
  type a city, select it, and screenshot just the app card. The Swagger image is captured from
  the live BFF at `/docs`. Both images in the README are real captures, not mockups.

## Reflection

- Where AI helped most: scaffolding a consistent, layered, fully typed codebase quickly; writing
  the timezone-aware forecast aggregation and the keyset pagination together with the tests that
  prove them; and producing thorough, truthful documentation and real diagrams and screenshots.
- Where AI was risky or wrong: dependency and toolchain plumbing. The esbuild/tsx mismatch and
  the audit churn were not logic bugs but environment issues that only surfaced when commands
  were actually run, not assumed to pass.
- What needed deliberate judgment: resolving the MUI-versus-CSS-Modules contradiction in the
  brief, and choosing an honest place for pagination rather than bolting it onto fixed-size data.
- What was double-checked by running it, not reasoning about it: every test suite, both
  production builds, the live BFF against the real OpenWeather host (the 401-to-`MISSING_API_KEY`
  mapping), and the rendered screenshots and diagrams.
- What would be improved with more time: Playwright end-to-end coverage, a persisted unit
  preference, a shared Redis cache for multi-instance deployments, and request tracing and
  metrics.
