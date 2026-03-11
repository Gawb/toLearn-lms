import type { EvaluationRepository } from '@domain/repositories/EvaluationRepository';

export class DeleteEvaluation {
    private readonly repository: EvaluationRepository;

    constructor(repository: EvaluationRepository) {
        this.repository = repository;
    }

    async execute(id: string, token: string): Promise<void> {
        await this.repository.delete(id, token);
    }
}
