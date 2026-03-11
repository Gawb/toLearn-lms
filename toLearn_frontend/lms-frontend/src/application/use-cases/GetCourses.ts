import type { Course } from '@domain/models/Course';
import type { CourseRepository } from '@domain/repositories/CourseRepository';

export class GetCourses {
    private readonly repository: CourseRepository;

    constructor(repository: CourseRepository) {
        this.repository = repository;
    }

    async execute(token?: string): Promise<Course[]> {
        return await this.repository.getAll(token);
    }
}