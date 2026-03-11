import type { AuthRepository, AuthResponse } from '@domain/repositories/AuthRepository';
import { jwtDecode } from 'jwt-decode';
import { httpClient } from '@infrastructure/http/HttpClient';

interface JWTPayload {
    sub: string; // userId
    role: string;
    email?: string;
    iat?: number;
    exp?: number;
}

export class HttpAuthRepository implements AuthRepository {
    async login(email: string, password: string): Promise<AuthResponse> {
        const data = await httpClient.post<any>('/auth/login', { email, password });
        const token = data.access_token;

        // Decodificar JWT para extraer userId y role
        const decoded = jwtDecode<JWTPayload>(token);


        return {
            access_token: token,
            role: decoded.role,
            userId: decoded.sub
        };
    }

    async register(firstName: string, lastName: string, email: string, password: string): Promise<void> {
        await httpClient.post<any>('/auth/register', { firstName, lastName, email, password });
    }
}