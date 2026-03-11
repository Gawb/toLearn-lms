import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { HttpEnrollmentRepository } from '@infrastructure/repositories/HttpEnrollmentRepository';
import { EnrollStudent } from '@application/use-cases/EnrollStudent';
import { CheckEnrollmentStatus } from '@application/use-cases/CheckEnrollmentStatus';
import { GetMyCourses } from '@application/use-cases/GetMyCourses';
import type { EnrolledCourse } from '@domain/repositories/EnrollmentRepository';

const repository = new HttpEnrollmentRepository();

/**
 * Hook para obtener el estado de inscripción de un estudiante en un curso
 */
export function useEnrollmentStatus(courseId: string | undefined, token: string | null) {
    return useSuspenseQuery({
        queryKey: ['enrollment-status', courseId, token],
        queryFn: async (): Promise<boolean> => {
            if (!courseId || !token) throw new Error("Course ID and token required");
            const useCase = new CheckEnrollmentStatus(repository);
            const result = await useCase.execute(courseId, token);
            return !!result;
        }
    });
}

/**
 * Hook para inscribir a un estudiante en un curso
 */
export function useEnrollStudent() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ courseId, token }: { courseId: string; token: string }) => {
            const useCase = new EnrollStudent(repository);
            const success = await useCase.execute(courseId, token);
            if (!success) {
                throw new Error('Error al inscribirse en el curso');
            }
            return success;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['enrollment-status', variables.courseId] });
            queryClient.invalidateQueries({ queryKey: ['my-courses'] });
        }
    });
}

/**
 * Hook para obtener los cursos en los que está inscrito el estudiante actual
 */
export function useMyCourses(token: string | null) {
    return useSuspenseQuery({
        queryKey: ['my-courses', token],
        queryFn: async (): Promise<EnrolledCourse[]> => {
            if (!token) throw new Error("Token is required");
            const useCase = new GetMyCourses(repository);
            return await useCase.execute(token);
        }
    });
}
