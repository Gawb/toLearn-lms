import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { HttpLessonRepository } from '@infrastructure/repositories/HttpLessonRepository';
import { CreateLesson } from '@application/use-cases/CreateLesson';
import type { Lesson } from '@domain/models/Lesson';

const repository = new HttpLessonRepository();

/**
 * Hook para obtener una lección por su ID
 */
export function useLesson(lessonId: string | undefined) {
    return useQuery({
        queryKey: ['lesson', lessonId],
        queryFn: async (): Promise<Lesson | null> => {
            if (!lessonId) return null;
            return await repository.getById(lessonId);
        },
        enabled: !!lessonId,
    });
}

/**
 * Hook para crear una nueva lección
 */
export function useCreateLesson() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            title,
            content,
            videoUrl,
            resourceType,
            courseId,
            moduleId,
            token
        }: {
            title: string;
            content: string;
            videoUrl?: string;
            resourceType?: string;
            courseId: string;
            moduleId: string;
            token: string;
        }) => {
            const useCase = new CreateLesson(repository);
            return await useCase.execute({ title, content, videoUrl, resourceType, courseId, moduleId }, token);
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['modules', variables.moduleId] });
            queryClient.invalidateQueries({ queryKey: ['course-details'] });
        }
    });
}

/**
 * Hook para actualizar una lección existente
 */
export function useUpdateLesson() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            id,
            title,
            content,
            videoUrl,
            resourceType,
            moduleId,
            token
        }: {
            id: string;
            title: string;
            content: string;
            videoUrl?: string;
            resourceType?: string;
            moduleId?: string;
            token: string;
        }) => {
            await repository.update(id, { title, content, videoUrl, resourceType, moduleId }, token);
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['lesson', variables.id] });
            if (variables.moduleId) {
                queryClient.invalidateQueries({ queryKey: ['modules', variables.moduleId] });
            }
            queryClient.invalidateQueries({ queryKey: ['course-details'] });
        }
    });
}

/**
 * Hook para eliminar una lección
 */
export function useDeleteLesson() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, token }: { id: string; token: string }) => {
            await repository.delete(id, token);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lesson'] });
            queryClient.invalidateQueries({ queryKey: ['modules'] });
            queryClient.invalidateQueries({ queryKey: ['course-details'] });
        }
    });
}
