import { Request, Response, NextFunction } from 'express';
import logger from '../utils/logger';

/**
 * Middleware to log HTTP requests
 * Only logs when NODE_ENV is set to 'development' (case-insensitive)
 */
export const requestLogger = (req: Request, res: Response, next: NextFunction) => {
    const nodeEnv = process.env.NODE_ENV?.toLowerCase();

    // Only log if NODE_ENV is 'development' (case-insensitive)
    if (nodeEnv === 'development') {
        const startTime = Date.now();

        // Log request details
        logger.info('Incoming Request', {
            method: req.method,
            url: req.url,
            path: req.path,
            ip: req.ip || req.socket.remoteAddress,
            userAgent: req.get('user-agent'),
            body: req.body,
            query: req.query,
            params: req.params,
        });

        // Capture response
        const originalSend = res.send;
        res.send = function (data: any): Response {
            const duration = Date.now() - startTime;

            logger.info('Outgoing Response', {
                method: req.method,
                url: req.url,
                statusCode: res.statusCode,
                duration: `${duration}ms`,
            });

            return originalSend.call(this, data);
        };
    }

    next();
};
