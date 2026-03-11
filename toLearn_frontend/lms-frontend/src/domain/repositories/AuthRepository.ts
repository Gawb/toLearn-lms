export interface AuthResponse {
    access_token: string;
    role: string;
    userId: string;
}

export interface AuthRepository {
    login(email: string, password: string): Promise<AuthResponse>;
    register(firstName: string, lastName: string, email: string, password: string): Promise<void>;
}