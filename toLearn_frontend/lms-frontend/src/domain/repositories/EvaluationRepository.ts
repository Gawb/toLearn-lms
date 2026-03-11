
import type { Evaluation } from "@domain/models/Evaluation";
import type { EvaluationResult } from "@domain/models/EvaluationResult";
import type { CreateEvaluationDto, UpdateEvaluationDto } from "@domain/dtos/EvaluationDto";

export interface EvaluationRepository {
    getById(id: string, token: string): Promise<Evaluation | null>;
    submitQuiz(id: string, answers: { questionId: string, answerId: string }[], token: string): Promise<EvaluationResult | null>;
    create(data: CreateEvaluationDto, token: string): Promise<boolean>;
    update(id: string, data: UpdateEvaluationDto, token: string): Promise<boolean>;
    delete(id: string, token: string): Promise<boolean>;
}
