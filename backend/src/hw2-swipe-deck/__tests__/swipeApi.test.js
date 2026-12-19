import { describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { createApp } from '../../app.js';

describe('HW2 Backend — Express + Mongoose 8 Swipe API', () => {
  it('GET /api/profiles returns profiles via .lean() async/await', async () => {
    const mockProfiles = [
      { _id: 'p1', name: 'Minh Anh', age: 21, role: 'Frontend Dev', bio: 'React 19 enthusiast' },
      { _id: 'p2', name: 'Quang Huy', age: 22, role: 'Backend Dev', bio: 'Express & MongoDB' },
    ];
    const leanFn = vi.fn().mockResolvedValue(mockProfiles);
    const ProfileModel = {
      find: vi.fn().mockReturnValue({ lean: leanFn }),
    };
    const SwipeModel = { create: vi.fn() };

    const app = createApp({ ProfileModel, SwipeModel });
    const res = await request(app).get('/api/profiles');

    expect(res.status).toBe(200);
    expect(res.body).toEqual(mockProfiles);
    expect(ProfileModel.find).toHaveBeenCalledTimes(1);
    expect(leanFn).toHaveBeenCalledTimes(1);
  });

  it('POST /api/swipe validates payload and returns 201 on valid swipe', async () => {
    const created = {
      _id: 's1',
      profileId: 'p1',
      direction: 'right',
      type: 'LIKE',
    };
    const ProfileModel = { find: vi.fn() };
    const SwipeModel = { create: vi.fn().mockResolvedValue(created) };

    const app = createApp({ ProfileModel, SwipeModel });
    const res = await request(app)
      .post('/api/swipe')
      .send({ profileId: 'p1', direction: 'right', type: 'LIKE' });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({ profileId: 'p1', direction: 'right', type: 'LIKE' });
    expect(SwipeModel.create).toHaveBeenCalledTimes(1);
  });

  it('POST /api/swipe returns 400 when required fields are missing or invalid', async () => {
    const ProfileModel = { find: vi.fn() };
    const SwipeModel = { create: vi.fn() };

    const app = createApp({ ProfileModel, SwipeModel });

    const missingRes = await request(app).post('/api/swipe').send({});
    expect(missingRes.status).toBe(400);
    expect(missingRes.body.error).toBeTruthy();

    const badTypeRes = await request(app)
      .post('/api/swipe')
      .send({ profileId: 'p1', direction: 'diagonal', type: 'INVALID' });
    expect(badTypeRes.status).toBe(400);
    expect(badTypeRes.body.error).toBeTruthy();
    expect(SwipeModel.create).not.toHaveBeenCalled();
  });

  it('POST /api/swipe returns 400 when SwipeModel.create throws a validation error', async () => {
    const ProfileModel = { find: vi.fn() };
    const SwipeModel = {
      create: vi.fn().mockRejectedValue(new Error('Validation failed: invalid profileId')),
    };

    const app = createApp({ ProfileModel, SwipeModel });
    const res = await request(app)
      .post('/api/swipe')
      .send({ profileId: 'p1', direction: 'left', type: 'PASS' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/validation failed/i);
  });

  it('configures CORS header for http://localhost:5173', async () => {
    const ProfileModel = {
      find: vi.fn().mockReturnValue({ lean: vi.fn().mockResolvedValue([]) }),
    };
    const SwipeModel = { create: vi.fn() };

    const app = createApp({ ProfileModel, SwipeModel });
    const res = await request(app)
      .get('/api/profiles')
      .set('Origin', 'http://localhost:5173');

    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });
});
