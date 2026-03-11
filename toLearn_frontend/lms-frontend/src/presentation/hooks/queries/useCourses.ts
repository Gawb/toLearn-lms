import { useQuery, useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { HttpCourseRepository } from '@infrastructure/repositories/HttpCourseRepository';
import { GetCourses } from '@application/use-cases/GetCourses';
import { GetCourseById } from '@application/use-cases/GetCourseById';
import { CreateCourse } from '@application/use-cases/CreateCourse';
import type { Course } from '@domain/models/Course';

const repository = new HttpCourseRepository();

/**
 * Hook para obtener todos los cursos
 */
export function useCourses(token?: string | null) {
    return useQuery({
        queryKey: ['courses', token],
        queryFn: async (): Promise<Course[]> => {
            const useCase = new GetCourses(repository);
            return await useCase.execute(token || undefined);
        },
        enabled: true, // Always run, even if no token (public view)
    });
}

/**
 * Hook para crear un nuevo curso
 */
export function useCreateCourse() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ title, description, passingThreshold, token }: {
            title: string;
            description: string;
            passingThreshold: number;
            token: string
        }) => {
            const useCase = new CreateCourse(repository);
            return await useCase.execute({ title, description, passingThreshold }, token);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['courses'] });
        }
    });
}

/**
 * Hook para actualizar un curso existente
 */
export function useUpdateCourse() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, title, description, passingThreshold, token }: {
            id: string;
            title: string;
            description: string;
            passingThreshold: number;
            token: string
        }) => {
            await repository.update(id, { title, description, passingThreshold }, token);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['courses'] });
        }
    });
}

/**
 * Hook para eliminar un curso
 */
export function useDeleteCourse() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, token }: { id: string; token: string }) => {
            await repository.delete(id, token);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['courses'] });
        }
    });
}

/**
 * Hook para obtener un curso por ID usando Suspense
 */
export function useCourse(id: string | undefined, token?: string | null) {
    return useSuspenseQuery({
        queryKey: ['course', id, token],
        queryFn: async (): Promise<Course> => {
            if (!id) throw new Error("Course ID is required");
            const useCase = new GetCourseById(repository);
            const course = await useCase.execute(id);
            if (!course) throw new Error("Course not found");
            return course as Course;
        }
    });
}

/**
 * Hook para cambiar el estado de un curso
 */
export function useChangeCourseStatus() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, status, token }: { id: string; status: 'submit' | 'approve' | 'reject'; token: string }) => {
            await repository.changeStatus(id, status, token);
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['courses'] });
            queryClient.invalidateQueries({ queryKey: ['course', variables.id] });
        }
    });
}
