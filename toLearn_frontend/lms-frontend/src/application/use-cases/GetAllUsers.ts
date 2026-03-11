import type { UsersRepository } from '@domain/repositories/UsersRepository';

export class GetAllUsers {
    private readonly repository: UsersRepository;

    constructor(repository: UsersRepository) {
        this.repository = repository;
    }

    async execute(token: string) {
        return this.repository.getAll(token);
    }
}
