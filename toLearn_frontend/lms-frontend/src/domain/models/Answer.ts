
export interface Answer {
    id: string;
    content: string;
    isCorrect?: boolean; // Typically hidden from frontend unless in edit mode or result view
    questionId: string;
}
