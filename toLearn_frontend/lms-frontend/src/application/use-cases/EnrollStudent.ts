import type { EnrollmentRepository } from '@domain/repositories/EnrollmentRepository';

export class EnrollStudent {
    private readonly repository: EnrollmentRepository
    constructor(repository: EnrollmentRepository) {
        this.repository = repository
    }

    async execute(courseId: string, token: string): Promise<boolean> {
        return await this.repository.enroll(courseId, token);
    }
}