import type { Lesson } from '@domain/models/Lesson';
import type { LessonRepository } from '@domain/repositories/LessonRepository';

export class GetLessonsByCourse {
    private readonly repository: LessonRepository;

    constructor(repository: LessonRepository) {
        this.repository = repository;
    }

    async execute(courseId: string): Promise<Lesson[]> {
        return await this.repository.getByCourseId(courseId);
    }
}