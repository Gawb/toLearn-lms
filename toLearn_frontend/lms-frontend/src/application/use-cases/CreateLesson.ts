import type { LessonRepository } from '@domain/repositories/LessonRepository';

export class CreateLesson {
    private readonly repository: LessonRepository;

    constructor(repository: LessonRepository) {
        this.repository = repository;
    }

    async execute(
        data: { title: string; content: string; videoUrl?: string; resourceType?: string; courseId: string; moduleId?: string },
        token: string
    ): Promise<void> {
        if (!data.title) throw new Error("validation.titleRequired");
        if (!data.courseId) throw new Error("validation.courseIdRequired");

        await this.repository.create(data, token);
    }
}