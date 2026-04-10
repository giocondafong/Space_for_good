import { Router } from 'express';
import { createNotification, markAsRead, getUnreadCount, getNotifications } from '../services/notifications.js';

const router = Router();

router.post('/', async (req, res, next) => {
  try { res.json(await createNotification(req.body)); } catch (err) { next(err); }
});
router.get('/unread/:userId', async (req, res, next) => {
  try { res.json({ count: await getUnreadCount(req.params.userId) }); } catch (err) { next(err); }
});
router.get('/:userId', async (req, res, next) => {
  try { res.json(await getNotifications(req.params.userId, req.query)); } catch (err) { next(err); }
});
router.patch('/:id/read', async (req, res, next) => {
  try { res.json(await markAsRead(req.params.id, req.body.userId)); } catch (err) { next(err); }
});

export default router;
