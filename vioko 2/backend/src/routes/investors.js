import { Router } from 'express';
const r = Router();
r.post('/profile', (req, res) => res.json({ message: 'Investor profile created', data: req.body }));
r.get('/dealflow', (req, res) => res.json({ message: 'Deal flow endpoint' }));
r.post('/invest', (req, res) => res.json({ message: 'Investment endpoint' }));
export default r;
