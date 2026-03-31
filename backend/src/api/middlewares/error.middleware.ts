import { Request, Response, NextFunction } from 'express';
import ApiError from '../../core/utils/ApiError';
import logger from '../../core/utils/logger';

export const errorConverter = (err: any, req: Request, res: Response, next: NextFunction) => {
  if (!(err instanceof ApiError)) {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';
    err = new ApiError(statusCode, message);
  }
  next(err);
};

export const errorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error(`${err.statusCode} - ${err.message}`);
  res.status(err.statusCode).json({
    success: false,
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
  });
};