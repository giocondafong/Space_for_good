import { createClient } from '@supabase/supabase-js';

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

// Notification types
export const NOTIFICATION_TYPES = {
  NEW_MATCH:          'new_match',
  MESSAGE_RECEIVED:   'message_received',
  CREDENTIAL_VERIFIED:'credential_verified',
  PAYMENT_RECEIVED:   'payment_received',
  PROJECT_UPDATE:     'project_update',
  NDA_SIGNED:         'nda_signed',
  REVIEW_RECEIVED:    'review_received',
  DISPUTE_OPENED:     'dispute_opened',
  INVESTMENT_UPDATE:  'investment_update',
};

// ─── Create and broadcast notification ────────────────────
export async function createNotification({
  userId, type, title, body, data = {}, priority = 'normal',
}) {
  const { error } = await supabase
    .from('notifications')
    .insert({
      user_id:    userId,
      type,
      title,
      body,
      data,
      priority,
      read:       false,
      created_at: new Date().toISOString(),
    });

  if (error) throw new Error(`Notification error: ${error.message}`);

  // Supabase Realtime broadcasts automatically via postgres_changes
  return { ok: true };
}

// ─── Bulk notify (e.g. new project posted) ────────────────
export async function notifyMatchingProfessionals({ projectId, projectTitle, professionalIds }) {
  const notifications = professionalIds.map(userId => ({
    user_id:    userId,
    type:       NOTIFICATION_TYPES.NEW_MATCH,
    title:      'Nuevo match IA disponible',
    body:       `El proyecto "${projectTitle}" es compatible con tu perfil. ¡Revísalo ahora!`,
    data:       { project_id: projectId },
    priority:   'high',
    read:       false,
    created_at: new Date().toISOString(),
  }));

  const { error } = await supabase
    .from('notifications')
    .insert(notifications);

  if (error) throw new Error(`Bulk notification error: ${error.message}`);
  return { sent: notifications.length };
}

// ─── Mark as read ──────────────────────────────────────────
export async function markAsRead(notificationId, userId) {
  const { error } = await supabase
    .from('notifications')
    .update({ read: true, read_at: new Date().toISOString() })
    .eq('id', notificationId)
    .eq('user_id', userId);
  if (error) throw new Error(error.message);
  return { ok: true };
}

// ─── Get unread count ──────────────────────────────────────
export async function getUnreadCount(userId) {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', userId)
    .eq('read', false);
  if (error) throw new Error(error.message);
  return count || 0;
}

// ─── Get notifications paginated ──────────────────────────
export async function getNotifications(userId, { page = 1, limit = 20 } = {}) {
  const from = (page - 1) * limit;
  const { data, error, count } = await supabase
    .from('notifications')
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(from, from + limit - 1);
  if (error) throw new Error(error.message);
  return { notifications: data, total: count, page, limit };
}
