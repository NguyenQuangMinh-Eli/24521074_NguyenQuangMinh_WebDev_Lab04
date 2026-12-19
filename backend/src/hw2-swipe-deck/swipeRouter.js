import express from 'express';
import { Profile, Swipe } from './models.js';

const VALID_DIRECTIONS = new Set(['left', 'right', 'up']);
const VALID_TYPES = new Set(['LIKE', 'PASS', 'SUPER_LIKE']);

export function validateSwipePayload(body) {
  if (!body || typeof body !== 'object') {
    return 'Request body must be a JSON object';
  }
  const { profileId, direction, type } = body;

  if (typeof profileId !== 'string' || profileId.trim().length === 0) {
    return 'profileId is required and must be a non-empty string';
  }
  if (!VALID_DIRECTIONS.has(direction)) {
    return 'direction must be one of: left, right, up';
  }
  if (!VALID_TYPES.has(type)) {
    return 'type must be one of: LIKE, PASS, SUPER_LIKE';
  }
  return null;
}

export function createSwipeRouter({
  ProfileModel = Profile,
  SwipeModel = Swipe,
} = {}) {
  const router = express.Router();

  router.get('/profiles', async (_req, res) => {
    try {
      const profiles = await ProfileModel.find().lean();
      res.status(200).json(profiles);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });

  router.post('/swipe', async (req, res) => {
    const validationError = validateSwipePayload(req.body);
    if (validationError) {
      res.status(400).json({ error: validationError });
      return;
    }

    try {
      const record = await SwipeModel.create({
        profileId: req.body.profileId.trim(),
        direction: req.body.direction,
        type: req.body.type,
      });
      res.status(201).json(record);
    } catch (err) {
      res.status(400).json({ error: err.message });
    }
  });

  return router;
}
