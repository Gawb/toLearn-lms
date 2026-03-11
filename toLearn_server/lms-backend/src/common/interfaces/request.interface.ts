import { Request } from 'express';
import { AuthenticatedUser } from '../interfaces/jwt.interface';

/**
 * Extended Express Request with authenticated user
 */
export interface AuthenticatedRequest extends Request {
    user: AuthenticatedUser;
}
