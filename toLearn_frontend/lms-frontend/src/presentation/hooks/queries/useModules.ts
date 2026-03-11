import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { HttpModuleRepository } from '@infrastructure/repositories/HttpModuleRepository';
import type { Module } from '@domain/models/Module';
import type { CreateModuleParams, UpdateModuleParams } from '@domain/repositories/ModuleRepository';

const repository = new HttpModuleRepository();

/**
 * Hook para obtener todos los módulos de un curso específico
 */
export function useModules(courseId: string | undefined, token: string | null) {
    return useQuery({
        queryKey: ['modules', courseId],
        queryFn: async (): Promise<Module[]> => {
            if (!courseId || !token) return [];
            return await repository.getByCourseId(courseId, token);
        },
        enabled: !!courseId && !!token,
    });
}

/**
 * Hook para crear un nuevo módulo
 */
export function useCreateModule() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            data,
            token
        }: {
            data: CreateModuleParams;
            token: string;
        }) => {
            return await repository.create(data, token);
        },
        onSuccess: (_, variables) => {
            // Invalida los módulos de ese curso para recargarlos
            queryClient.invalidateQueries({ queryKey: ['modules', variables.data.courseId] });
            // También invalida el curso completo
            queryClient.invalidateQueries({ queryKey: ['course-details', variables.data.courseId] });
        }
    });
}

/**
 * Hook para actualizar un módulo existente
 */
export function useUpdateModule() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({
            id,
            data,
            token
        }: {
            id: string;
            data: UpdateModuleParams & { courseId: string };
            token: string;
        }) => {
            return await repository.update(id, data, token);
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['modules', variables.data.courseId] });
            queryClient.invalidateQueries({ queryKey: ['course-details', variables.data.courseId] });
        }
    });
}

/**
 * Hook para eliminar un módulo
 */
export function useDeleteModule() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ id, courseId: _courseId, token }: { id: string; courseId: string; token: string }) => {
            return await repository.delete(id, token);
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['modules', variables.courseId] });
            queryClient.invalidateQueries({ queryKey: ['course-details', variables.courseId] });
        }
    });
}
