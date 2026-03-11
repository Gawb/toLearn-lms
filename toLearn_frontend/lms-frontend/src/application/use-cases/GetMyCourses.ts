import type { EnrollmentRepository, EnrolledCourse } from '@domain/repositories/EnrollmentRepository';

export class GetMyCourses {
    private readonly repository: EnrollmentRepository;

    constructor(repository: EnrollmentRepository) {
        this.repository = repository;
    }

    async execute(token: string): Promise<EnrolledCourse[]> {
        return await this.repository.getMyCourses(token);
    }
}