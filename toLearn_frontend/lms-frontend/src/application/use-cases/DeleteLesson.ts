import type { LessonRepository } from '@domain/repositories/LessonRepository';

export class DeleteLesson {
    private repository: LessonRepository;

    constructor(repository: LessonRepository) {
        this.repository = repository;
    }

    async execute(id: string, token: string): Promise<void> {
        return this.repository.delete(id, token);
    }
}
