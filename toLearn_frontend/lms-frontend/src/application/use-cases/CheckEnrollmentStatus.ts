import type { EnrollmentRepository, Enrollment } from '@domain/repositories/EnrollmentRepository';

export class CheckEnrollmentStatus {
    private readonly repository: EnrollmentRepository
    constructor(repository: EnrollmentRepository) {
        this.repository = repository;
    }

    async execute(courseId: string, token: string): Promise<Enrollment | null> {
        return await this.repository.checkStatus(courseId, token);
    }
}