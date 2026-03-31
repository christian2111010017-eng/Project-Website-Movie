import { createClient } from 'redis';
import logger from '../core/utils/logger';

const redisClient = createClient({
  url: process.env.REDIS_URL
});

redisClient.on('error', (err) => logger.error('Redis Client Error', err));

export default redisClient;