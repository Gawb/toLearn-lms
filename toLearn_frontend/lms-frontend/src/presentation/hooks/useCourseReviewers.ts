import { useMutation, useQueryClient } from '@tanstack/react-query';
import { HttpCourseRepository } from '@infrastructure/repositories/HttpCourseRepository';
import { AssignReviewer } from '@application/use-cases/AssignReviewer';

const repository = new HttpCourseRepository();

export function useCourseReviewers() {
    const queryClient = useQueryClient();

    const assignReviewerMutation = useMutation({
        mutationFn: async ({ courseId, userId, token }: { courseId: string; userId: string; token: string }) => {
            const useCase = new AssignReviewer(repository);
            await useCase.execute(courseId, userId, token);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['courses'] });
        },
    });

    return {
        assignReviewer: assignReviewerMutation.mutateAsync,
        isLoading: assignReviewerMutation.isPending,
        error: assignReviewerMutation.error
    };
}
