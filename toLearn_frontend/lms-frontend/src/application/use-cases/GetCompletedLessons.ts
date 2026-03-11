import type { LessonProgressRepository } from '@domain/repositories/LessonProgressRepository';

export class GetCompletedLessons {
    private readonly repository: LessonProgressRepository
    constructor(repository: LessonProgressRepository) {
        this.repository = repository;
    }

    async execute(courseId: string, token: string): Promise<string[]> {
        return await this.repository.getCompletedLessons(courseId, token);
    }
}