import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { connectDB } from './db/pool.js';
import memberLedgerRoutes from './routes/memberLedger.js';
import reviewRoutes from './routes/reviews.js';
import { errorHandler } from './middleware/errorHandler.js';
const app = express();
const PORT = process.env.PORT || 4000;
const defaultOrigins =
  process.env.NODE_ENV === 'production'
    ? ['https:
    : ['http:
const allowedOrigins = (process.env.CORS_ORIGIN ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
const corsOrigins = allowedOrigins.length ? allowedOrigins : defaultOrigins;
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) {
        return callback(null, true);
      }
      if (process.env.NODE_ENV !== 'production') {
        return callback(null, true);
      }
      if (corsOrigins.includes('*') || corsOrigins.includes(origin)) {
        return callback(null, true);
      }
      console.warn(`Blokkerte CORS-forespørsel fra ${origin}`);
      return callback(new Error('Origin ikke tillatt.'), false);
    },
    credentials: true,
  })
);
app.use(express.json());
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});
app.use('/api/member-ledger', memberLedgerRoutes);
app.use('/api/reviews', reviewRoutes);
app.use((_req, res) => {
  res.status(404).json({ message: 'Ikke funnet.' });
});
app.use(errorHandler);
const startServer = async () => {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`SportZal API kjører på http:
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};
startServer();
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
});