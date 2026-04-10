import { Router } from 'express';
import { verifyCredential, getCredentials } from '../services/credentials.js';

const router = Router();

router.post('/verify', async (req, res, next) => {
  try {
    const { imageBase64, mediaType, professionalId } = req.body;
    if (!imageBase64 || !professionalId) return res.status(400).json({ error: 'imageBase64 and professionalId required' });
    const result = await verifyCredential({ imageBase64, mediaType, professionalId });
    res.json(result);
  } catch (err) { next(err); }
});

router.get('/:professionalId', async (req, res, next) => {
  try {
    const data = await getCredentials(req.params.professionalId);
    res.json(data);
  } catch (err) { next(err); }
});

export default router;
