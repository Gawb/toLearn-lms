import type { AuthRepository } from '@domain/repositories/AuthRepository';

export class RegisterUser {
    private repository: AuthRepository;

    constructor(repository: AuthRepository) {
        this.repository = repository;
    }

    async execute(firstName: string, lastName: string, email: string, password: string): Promise<void> {
        await this.repository.register(firstName, lastName, email, password);
    }
}
