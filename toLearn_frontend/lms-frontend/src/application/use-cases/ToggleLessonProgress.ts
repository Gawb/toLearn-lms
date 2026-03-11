import type { LessonProgressRepository } from '@domain/repositories/LessonProgressRepository';

export class ToggleLessonProgress {
    private readonly repository: LessonProgressRepository
    constructor(repository: LessonProgressRepository) {
        this.repository = repository;
    }

    async execute(lessonId: string, token: string) {
        return await this.repository.toggleProgress(lessonId, token);
    }
}