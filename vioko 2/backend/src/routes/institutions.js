// institutions.js
import { Router } from 'express';
const r = Router();
r.get('/', (req, res) => res.json({ message: 'Institutions endpoint — coming soon' }));
r.get('/:id', (req, res) => res.json({ message: `Institution ${req.params.id}` }));
export default r;
