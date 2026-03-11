import type { Course } from '@domain/models/Course';
import type { CourseRepository } from '@domain/repositories/CourseRepository';

export class GetCourseById {
    private readonly repository: CourseRepository;

    constructor(repository: CourseRepository) {
        this.repository = repository;
    }

    async execute(id: string): Promise<Course | null> {
        return await this.repository.getById(id);
    }
}