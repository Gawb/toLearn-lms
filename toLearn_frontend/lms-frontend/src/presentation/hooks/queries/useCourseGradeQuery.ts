import { useSuspenseQuery } from '@tanstack/react-query';
import { HttpEnrollmentRepository } from '@infrastructure/repositories/HttpEnrollmentRepository';
import type { GradeData } from '@domain/repositories/EnrollmentRepository';

const repository = new HttpEnrollmentRepository();

export function useCourseGradeQuery(courseId: string | undefined, token: string | null) {
    return useSuspenseQuery({
        queryKey: ['course-grade', courseId, token],
        queryFn: async (): Promise<GradeData | null> => {
            if (!courseId || !token) throw new Error("Course ID and token are required");
            const grade = await repository.getCourseGrade(courseId, token);
            return grade !== undefined ? grade : null;
        }
    });
}
