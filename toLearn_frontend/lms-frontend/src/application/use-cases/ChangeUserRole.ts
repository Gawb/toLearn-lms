import type { UsersRepository } from '@domain/repositories/UsersRepository';

export class ChangeUserRole {
    private readonly repository: UsersRepository;

    constructor(repository: UsersRepository) {
        this.repository = repository;
    }

    async execute(id: string, role: string, token: string) {
        return this.repository.changeRole(id, role, token);
    }
}
