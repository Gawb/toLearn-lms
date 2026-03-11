import type { ModuleRepository } from '@domain/repositories/ModuleRepository';

export class DeleteModule {
    private repository: ModuleRepository;
    constructor(repository: ModuleRepository) {
        this.repository = repository;
    }

    async execute(id: string, token: string): Promise<boolean> {
        return this.repository.delete(id, token);
    }
}
