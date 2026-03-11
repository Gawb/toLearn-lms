
import type { Lesson } from "@domain/models/Lesson";
import type { Evaluation } from "@domain/models/Evaluation";

export interface Module {
    id: string;
    title: string;
    order: number;
    weight: number;
    courseId: string;
    lessons: Lesson[];
    evaluation?: Evaluation;
}
