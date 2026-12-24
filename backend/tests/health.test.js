import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('CivicLens Backend API', () => {
  it('GET /api/health returns 200 ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('ok');
  });

  it('returns 404 for unknown routes', async () => {
    const res = await request(app).get('/api/unknown-route');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it('blocks unauthenticated access to citizen reports', async () => {
    const res = await request(app).get('/api/reports/my-reports');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('blocks unauthenticated access to authority analytics', async () => {
    const res = await request(app).get('/api/analytics/overview');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });
});