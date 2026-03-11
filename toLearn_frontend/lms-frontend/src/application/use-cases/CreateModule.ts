import type { Module } from '@domain/models/Module';
import type { ModuleRepository, CreateModuleParams } from '@domain/repositories/ModuleRepository';

export class CreateModule {
    private repository: ModuleRepository;

    constructor(repository: ModuleRepository) {
        this.repository = repository;
    }

    async execute(data: CreateModuleParams, token: string): Promise<Module | null> {
        return this.repository.create(data, token);
    }
}
