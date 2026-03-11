import { useMutation, useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import { HttpLessonRepository } from '@infrastructure/repositories/HttpLessonRepository';

const repository = new HttpLessonRepository();

export function useLessonProgress(courseId: string | undefined, token: string | null) {
    return useSuspenseQuery({
        queryKey: ['lesson-progress', courseId, token],
        queryFn: async (): Promise<string[]> => {
            if (!courseId || !token) throw new Error("Course ID and token are required");
            return await repository.getCompletedLessons(courseId, token);
        }
    });
}

export function useToggleLessonProgress() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async ({ lessonId, completed, token }: { lessonId: string; completed: boolean; token: string }) => {
            if (completed) {
                await repository.markAsCompleted(lessonId, token);
            } else {
                await repository.markAsIncomplete(lessonId, token);
            }
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['lesson-progress'] });
        }
    });
}
