const BASE = import.meta.env.VITE_API_URL || '/api';

async function request(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'API error');
  }
  return res.json();
}

// ─── Matching ─────────────────────────────────────────────
export const matching = {
  search: (body)            => request('POST', '/matching/search', body),
  feedback: (body)          => request('POST', '/matching/feedback', body),
};

// ─── Credentials ──────────────────────────────────────────
export const credentials = {
  verify: (body)            => request('POST', '/credentials/verify', body),
  get: (professionalId)     => request('GET',  `/credentials/${professionalId}`),
};

// ─── Payments ─────────────────────────────────────────────
export const payments = {
  createEscrow: (body)      => request('POST', '/payments/escrow', body),
  release: (id)             => request('POST', `/payments/release/${id}`),
  convert: (amount, from, to) => request('GET', `/payments/convert?amount=${amount}&from=${from}&to=${to}`),
  getByProject: (id)        => request('GET',  `/payments/project/${id}`),
};

// ─── NDA ──────────────────────────────────────────────────
export const nda = {
  generate: (body)          => request('POST', '/nda/generate', body),
  sign: (ndaId, body)       => request('POST', `/nda/${ndaId}/sign`, body),
  get: (ndaId)              => request('GET',  `/nda/${ndaId}`),
};

// ─── Notifications ────────────────────────────────────────
export const notifications = {
  getAll: (userId, params)  => request('GET',  `/notifications/${userId}?${new URLSearchParams(params)}`),
  unreadCount: (userId)     => request('GET',  `/notifications/unread/${userId}`),
  markRead: (id, userId)    => request('PATCH', `/notifications/${id}/read`, { userId }),
};

// ─── Health ───────────────────────────────────────────────
export const health = () => request('GET', '/health');
