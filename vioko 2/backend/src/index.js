import 'dotenv/config';
import express from 'express';
import cors from 'cors';

// Routes
import matchingRoutes from './routes/matching.js';
import credentialsRoutes from './routes/credentials.js';
import paymentsRoutes from './routes/payments.js';
import ndaRoutes from './routes/nda.js';
import notificationsRoutes from './routes/notifications.js';
import institutionsRoutes from './routes/institutions.js';
import investorsRoutes from './routes/investors.js';
import techTransferRoutes from './routes/techTransfer.js';
import i18nRoutes from './routes/i18n.js';

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// ─── Health check ─────────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    platform: 'VIOKO',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ─── Routes ───────────────────────────────────────────────
app.use('/api/matching',      matchingRoutes);
app.use('/api/credentials',   credentialsRoutes);
app.use('/api/payments',      paymentsRoutes);
app.use('/api/nda',           ndaRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/institutions',  institutionsRoutes);
app.use('/api/investors',     investorsRoutes);
app.use('/api/tech-transfer', techTransferRoutes);
app.use('/api/i18n',          i18nRoutes);

// ─── Error handler ────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('[VIOKO Error]', err.message);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

app.listen(PORT, () => {
  console.log(`🚀 VIOKO Backend running on port ${PORT}`);
  console.log(`   ENV: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
