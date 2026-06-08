import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { buildTestApp } from './helpers/test-app';

describe('GET /api/health', () => {
  it('reports that the service is healthy', async () => {
    const response = await request(buildTestApp()).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok' });
  });

  it('returns a structured 404 body for unknown routes', async () => {
    const response = await request(buildTestApp()).get('/api/unknown');
    expect(response.status).toBe(404);
    expect(response.body.error.code).toBe('NOT_FOUND');
  });
});
