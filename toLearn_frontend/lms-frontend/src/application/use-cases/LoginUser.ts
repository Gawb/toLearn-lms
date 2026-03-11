import type { AuthRepository, AuthResponse } from '@domain/repositories/AuthRepository';

export class LoginUser {
    private repository: AuthRepository;

    constructor(repository: AuthRepository) {
        this.repository = repository;
    }

    async execute(email: string, password: string): Promise<AuthResponse> {
        return await this.repository.login(email, password);
    }
}