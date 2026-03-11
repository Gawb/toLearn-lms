import type { LessonRepository } from '@domain/repositories/LessonRepository';

export class UpdateLesson {
    private repository: LessonRepository;

    constructor(repository: LessonRepository) {
        this.repository = repository;
    }

    async execute(id: string, lesson: { title: string, content: string, videoUrl?: string, resourceType?: string, moduleId?: string }, token: string): Promise<void> {
        return this.repository.update(id, lesson, token);
    }
}
