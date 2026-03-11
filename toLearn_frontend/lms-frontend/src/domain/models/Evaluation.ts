import type { Question } from "@domain/models/Question";

export interface Evaluation {
    id: string;
    title: string;
    passingThreshold: number;
    moduleId: string;
    questions?: Question[];
}
