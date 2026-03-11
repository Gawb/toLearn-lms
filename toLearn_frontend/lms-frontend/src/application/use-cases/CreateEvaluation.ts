import type { EvaluationRepository } from '@domain/repositories/EvaluationRepository';

export class CreateEvaluation {
    private readonly repository: EvaluationRepository;

    constructor(repository: EvaluationRepository) {
        this.repository = repository;
    }

    async execute(data: any, token: string): Promise<void> {
        // Basic validation
        if (!data.title) throw new Error("validation.titleRequired");
        if (data.questions && data.questions.length === 0) throw new Error("validation.minOneQuestion");

        await this.repository.create(data, token);
    }
}
