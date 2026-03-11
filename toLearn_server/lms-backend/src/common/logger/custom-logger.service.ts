import { Injectable, LoggerService } from '@nestjs/common';
import * as winston from 'winston';

@Injectable()
export class CustomLogger implements LoggerService {
    private logger: winston.Logger;

    constructor() {
        this.logger = winston.createLogger({
            level: process.env.LOG_LEVEL || 'info',
            format: winston.format.combine(
                winston.format.timestamp(),
                winston.format.errors({ stack: true }),
                winston.format.splat(),
                winston.format.json(),
            ),
            defaultMeta: { service: 'lms-backend' },
            transports: [
                // Console output (colorized for development)
                new winston.transports.Console({
                    format: winston.format.combine(
                        winston.format.colorize(),
                        winston.format.printf(({ timestamp, level, message, context, ...meta }) => {
                            const ctx = context ? `[${context}]` : '';
                            const metaStr = Object.keys(meta).length ? JSON.stringify(meta) : '';
                            return `${timestamp} ${level} ${ctx} ${message} ${metaStr}`;
                        }),
                    ),
                }),

                // File output for errors
                new winston.transports.File({
                    filename: 'logs/error.log',
                    level: 'error',
                }),

                // File output for all logs
                new winston.transports.File({
                    filename: 'logs/combined.log',
                }),
            ],
        });
    }

    log(message: string, context?: string) {
        this.logger.info(message, { context });
    }

    error(message: string, trace?: string, context?: string) {
        this.logger.error(message, { trace, context });
    }

    warn(message: string, context?: string) {
        this.logger.warn(message, { context });
    }

    debug(message: string, context?: string) {
        this.logger.debug(message, { context });
    }

    verbose(message: string, context?: string) {
        this.logger.verbose(message, { context });
    }

    // Custom methods for structured logging
    logAuthAttempt(email: string, success: boolean, ip?: string) {
        this.logger.info('Authentication attempt', {
            context: 'AuthService',
            email,
            success,
            ip,
            timestamp: new Date().toISOString(),
        });
    }

    logDatabaseQuery(query: string, duration: number) {
        if (duration > 1000) {
            this.logger.warn('Slow database query detected', {
                context: 'Database',
                query,
                duration: `${duration}ms`,
            });
        }
    }

    logHttpRequest(method: string, url: string, statusCode: number, duration: number) {
        this.logger.info('HTTP Request', {
            context: 'HTTP',
            method,
            url,
            statusCode,
            duration: `${duration}ms`,
        });
    }
}
