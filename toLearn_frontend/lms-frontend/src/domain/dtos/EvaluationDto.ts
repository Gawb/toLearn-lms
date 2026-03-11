import type { Question } from "@domain/models/Question";

export interface CreateEvaluationDto {
    title: string;
    description?: string; // Optional in model check? Model doesn't have description, but maybe DTO needs it if backend expects it. Keeping optional.
    moduleId: string;
    questions: Question[];
    passingThreshold: number;
}

export interface UpdateEvaluationDto {
    title?: string;
    description?: string;
    questions?: Question[];
    passingThreshold?: number;
}
