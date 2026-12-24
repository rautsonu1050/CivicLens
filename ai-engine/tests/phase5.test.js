import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';

describe('Phase 5 Security & Route Guards', () => {
  it('blocks unauthenticated access to public-map', async () => {
    const res = await request(app).get('/api/incidents/public-map');
    expect(res.status).toBe(401);
  });

  it('blocks unauthenticated access to assistant chat', async () => {
    const res = await request(app)
      .post('/api/assistant/chat')
      .send({ message: 'Which incidents need attention?' });
    expect(res.status).toBe(401);
  });

  it('blocks unauthenticated access to geospatial hotspots', async () => {
    const res = await request(app).get('/api/analytics/hotspots');
    expect(res.status).toBe(401);
  });

  it('blocks unauthenticated access to AI feedback endpoint', async () => {
    const res = await request(app).post('/api/ai-feedback').send({});
    expect(res.status).toBe(401);
  });
});