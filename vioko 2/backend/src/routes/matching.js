import { Router } from 'express';
import { findMatches, saveFeedback } from '../services/matching.js';

const router = Router();

// POST /api/matching/search
router.post('/search', async (req, res, next) => {
  try {
    const { projectDescription, filters, limit } = req.body;
    if (!projectDescription) return res.status(400).json({ error: 'projectDescription is required' });
    const matches = await findMatches({ projectDescription, filters, limit });
    res.json({ matches, count: matches.length });
  } catch (err) { next(err); }
});

// POST /api/matching/feedback
router.post('/feedback', async (req, res, next) => {
  try {
    const result = await saveFeedback(req.body);
    res.json(result);
  } catch (err) { next(err); }
});

export default router;
