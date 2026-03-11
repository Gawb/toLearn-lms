import type { Module } from '@domain/models/Module';
import type { ModuleRepository, UpdateModuleParams } from '@domain/repositories/ModuleRepository';

export class UpdateModule {
    private repository: ModuleRepository;
    constructor(repository: ModuleRepository) {
        this.repository = repository;
    }

    async execute(id: string, data: UpdateModuleParams, token: string): Promise<Module | null> {
        return this.repository.update(id, data, token);
    }
}
