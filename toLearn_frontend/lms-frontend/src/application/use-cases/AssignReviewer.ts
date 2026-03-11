import type { CourseRepository } from "@domain/repositories/CourseRepository";

export class AssignReviewer {
    private repository: CourseRepository;

    constructor(repository: CourseRepository) {
        this.repository = repository;
    }

    async execute(courseId: string, userId: string, token: string): Promise<void> {
        return this.repository.assignReviewer(courseId, userId, token);
    }
}
