import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { CustomLogger } from '../logger/custom-logger.service';

@Injectable()
export class LoggingMiddleware implements NestMiddleware {
    constructor(private readonly logger: CustomLogger) { }

    use(req: Request, res: Response, next: NextFunction) {
        const startTime = Date.now();
        const { method, originalUrl } = req;

        res.on('finish', () => {
            const duration = Date.now() - startTime;
            const { statusCode } = res;

            this.logger.logHttpRequest(method, originalUrl, statusCode, duration);
        });

        next();
    }
}
