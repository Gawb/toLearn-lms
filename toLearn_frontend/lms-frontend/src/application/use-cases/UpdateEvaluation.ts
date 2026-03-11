import type { EvaluationRepository } from '@domain/repositories/EvaluationRepository';

export class UpdateEvaluation {
    private readonly repository: EvaluationRepository;

    constructor(repository: EvaluationRepository) {
        this.repository = repository;
    }

    async execute(id: string, data: any, token: string): Promise<void> {
        await this.repository.update(id, data, token);
    }
}
