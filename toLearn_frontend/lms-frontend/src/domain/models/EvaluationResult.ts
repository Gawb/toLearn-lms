
export interface EvaluationResult {
    id: string;
    score: number;
    maxScore: number;
    passed: boolean;
    studentId: string;
    evaluationId: string;
    submittedAt: string; // Date string
}
