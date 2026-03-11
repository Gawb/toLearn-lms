
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { HttpCourseRepository } from "@infrastructure/repositories/HttpCourseRepository";
import { useToast } from "@presentation/context/ToastContext";

const courseRepository = new HttpCourseRepository();

export const useReviewAction = () => {
    const queryClient = useQueryClient();
    const { success, error } = useToast();

    return useMutation({
        mutationFn: async ({ id, action, token }: { id: string; action: 'approve' | 'reject'; token: string }) => {
            await courseRepository.changeStatus(id, action, token);
        },
        onSuccess: (_, variables) => {
            const actionText = variables.action === 'approve' ? 'aprobado' : 'rechazado';
            success(`Curso ${actionText} correctamente`);
            queryClient.invalidateQueries({ queryKey: ['courses'] });
            queryClient.invalidateQueries({ queryKey: ['course', variables.id] });
        },
        onError: () => {
            error("Error al procesar la revisión");
        }
    });
};
