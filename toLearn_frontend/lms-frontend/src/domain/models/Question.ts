
import type { Answer } from "@domain/models/Answer";

export interface Question {
    id: string;
    content: string;
    evaluationId: string;
    points?: number;
    answers?: Answer[];
}
