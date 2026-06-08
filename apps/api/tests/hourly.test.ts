import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { FORECAST_ENTRY_COUNT } from './helpers/fixtures';
import { buildTestApp } from './helpers/test-app';

const CHICAGO = { lat: 41.8781, lon: -87.6298 };
const PAGE_SIZE = 8;
const MAX_PAGES = 10;

describe('GET /api/forecast/hourly', () => {
  it('returns the first page with a cursor, hasMore, and the timezone offset', async () => {
    const response = await request(buildTestApp())
      .get('/api/forecast/hourly')
      .query({ ...CHICAGO, limit: PAGE_SIZE });
    expect(response.status).toBe(200);
    expect(response.body.items).toHaveLength(PAGE_SIZE);
    expect(response.body.hasMore).toBe(true);
    expect(typeof response.body.nextCursor).toBe('string');
    expect(typeof response.body.timezoneOffset).toBe('number');
  });

  it('paginates through the entire series with no gaps or overlaps', async () => {
    const app = buildTestApp();
    const seen: string[] = [];
    let cursor: string | null = null;
    let pages = 0;

    do {
      const query: Record<string, string | number> = { ...CHICAGO, limit: PAGE_SIZE };
      if (cursor !== null) {
        query.cursor = cursor;
      }
      const response = await request(app).get('/api/forecast/hourly').query(query);
      expect(response.status).toBe(200);
      for (const item of response.body.items) {
        seen.push(item.time);
      }
      cursor = response.body.nextCursor;
      pages += 1;
      if (pages > MAX_PAGES) {
        throw new Error('pagination did not terminate');
      }
    } while (cursor !== null);

    expect(seen).toHaveLength(FORECAST_ENTRY_COUNT);
    expect(new Set(seen).size).toBe(FORECAST_ENTRY_COUNT);
    expect(seen).toEqual([...seen].sort());
  });

  it('rejects a malformed cursor', async () => {
    const response = await request(buildTestApp())
      .get('/api/forecast/hourly')
      .query({ ...CHICAGO, cursor: 'not-a-valid-cursor' });
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects an out-of-range limit', async () => {
    const response = await request(buildTestApp())
      .get('/api/forecast/hourly')
      .query({ ...CHICAGO, limit: 0 });
    expect(response.status).toBe(400);
  });
});
