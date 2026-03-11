import type { UsersRepository } from '@domain/repositories/UsersRepository';

export class DeleteUser {
    private readonly repository: UsersRepository;

    constructor(repository: UsersRepository) {
        this.repository = repository;
    }

    async execute(id: string, token: string) {
        return this.repository.delete(id, token);
    }
}
