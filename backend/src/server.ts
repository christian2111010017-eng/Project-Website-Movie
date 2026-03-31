import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { PrismaClient } from '@prisma/client';
import redisClient from './config/redis';
import authRoutes from './api/routes/auth.routes';
import movieRoutes from './api/routes/movie.routes';
import { errorConverter, errorHandler } from './api/middlewares/error.middleware';
import logger from './core/utils/logger';

const app = express();
const prisma = new PrismaClient();

// ================== PERBAIKAN CORS ==================
// Sesuaikan origin dengan port frontend Anda (3000)
app.use(cors({
  origin: 'http://localhost:3000', // WAJIB PORT 3000
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
// ====================================================

app.use(helmet());
app.use(express.json());

// Rate Limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});
app.use('/api', limiter);

// Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/movies', movieRoutes);

app.get('/health', (req, res) => res.send('OK'));

// Error Handling
app.use(errorConverter);
app.use(errorHandler);

// Ambil port dari environment variable (Docker biasanya set ini) atau default 5000
const PORT = process.env.PORT || 5000;

// --- FUNGSI START ---
const start = async () => {
  let retries = 5;
  
  // Loop Redis
  while (retries) {
    try {
      await redisClient.connect();
      logger.info('✅ Redis connected');
      break;
    } catch (err) {
      logger.error(`❌ Redis connection failed. Retries left: ${retries - 1}`);
      retries -= 1;
      await new Promise(res => setTimeout(res, 5000));
    }
  }

  if (!retries) {
    logger.error('⛔ Could not connect to Redis. Exiting.');
    process.exit(1); 
  }

  // Jalankan Server
  app.listen(PORT, () => {
    logger.info(`🚀 Server running on port ${PORT}`);
  });
};

start();