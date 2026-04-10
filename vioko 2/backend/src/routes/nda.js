import { Router } from 'express';
import { generateNDA, signNDA, getNDA } from '../services/nda.js';

const router = Router();

router.post('/generate', async (req, res, next) => {
  try {
    const nda = await generateNDA(req.body);
    res.json(nda);
  } catch (err) { next(err); }
});

router.post('/:ndaId/sign', async (req, res, next) => {
  try {
    const result = await signNDA({ ndaId: req.params.ndaId, ipAddress: req.ip, ...req.body });
    res.json(result);
  } catch (err) { next(err); }
});

router.get('/:ndaId', async (req, res, next) => {
  try {
    const nda = await getNDA(req.params.ndaId);
    res.json(nda);
  } catch (err) { next(err); }
});

export default router;
