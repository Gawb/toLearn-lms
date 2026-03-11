import type { CourseRepository } from '@domain/repositories/CourseRepository';

export class CreateCourse {
    private readonly repository: CourseRepository;

    constructor(repository: CourseRepository) {
        this.repository = repository;
    }

    async execute(data: { title: string; description: string; passingThreshold?: number }, token: string): Promise<void> {
        await this.repository.create(data, token);
    }
}