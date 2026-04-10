import { Router } from 'express';
import { createEscrowPayment, releaseEscrow, convertCurrency, getProjectPayments } from '../services/payments.js';

const router = Router();

router.post('/escrow', async (req, res, next) => {
  try {
    const result = await createEscrowPayment(req.body);
    res.json(result);
  } catch (err) { next(err); }
});

router.post('/release/:paymentId', async (req, res, next) => {
  try {
    const result = await releaseEscrow(req.params.paymentId);
    res.json(result);
  } catch (err) { next(err); }
});

router.get('/convert', (req, res) => {
  const { amount, from, to } = req.query;
  res.json(convertCurrency(parseFloat(amount), from, to));
});

router.get('/project/:projectId', async (req, res, next) => {
  try {
    const data = await getProjectPayments(req.params.projectId);
    res.json(data);
  } catch (err) { next(err); }
});

export default router;
