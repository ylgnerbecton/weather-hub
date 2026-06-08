import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { buildTestApp } from './helpers/test-app';

describe('GET /api/locations', () => {
  it('rejects a missing query', async () => {
    const response = await request(buildTestApp()).get('/api/locations');
    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects a query shorter than two characters', async () => {
    const response = await request(buildTestApp()).get('/api/locations').query({ query: 'a' });
    expect(response.status).toBe(400);
  });

  it('returns normalized location candidates', async () => {
    const response = await request(buildTestApp())
      .get('/api/locations')
      .query({ query: 'Chicago' });
    expect(response.status).toBe(200);
    expect(response.body.items).toHaveLength(2);
    expect(response.body.items[0]).toMatchObject({
      name: 'Chicago',
      state: 'Illinois',
      country: 'US',
      label: 'Chicago, Illinois, US',
    });
    expect(typeof response.body.items[0].id).toBe('string');
    expect(typeof response.body.items[0].lat).toBe('number');
  });

  it('returns an empty list when no city matches', async () => {
    const response = await request(buildTestApp())
      .get('/api/locations')
      .query({ query: 'Nowhereville' });
    expect(response.status).toBe(200);
    expect(response.body.items).toEqual([]);
  });
});
