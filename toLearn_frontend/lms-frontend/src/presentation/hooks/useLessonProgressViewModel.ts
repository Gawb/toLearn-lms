
import { useState, useEffect, useCallback } from 'react';
import { HttpLessonProgressRepository } from '@infrastructure/repositories/HttpLessonProgressRepository';
import { useToast } from '@presentation/context/ToastContext';
import { useLanguage } from '@presentation/context/LanguageContext';

export function useLessonProgressViewModel(courseId: string | undefined, token: string | null) {
    const [completedLessons, setCompletedLessons] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const toast = useToast();
    const { t } = useLanguage();
    // In a real DI system, this would be injected
    const repository = new HttpLessonProgressRepository();

    const fetchProgress = useCallback(async () => {
        if (!courseId || !token) return;
        setLoading(true);
        try {
            const data = await repository.getCompletedLessons(courseId, token);
            setCompletedLessons(data);
        } catch (error) {
            console.error("Failed to load progress", error);
        } finally {
            setLoading(false);
        }
    }, [courseId, token]);

    useEffect(() => {
        fetchProgress();
    }, [fetchProgress]);

    const toggleLesson = async (lessonId: string) => {
        if (!token) return;
        try {
            await repository.toggleProgress(lessonId, token);
            // Refetch to ensure sync
            await fetchProgress();
        } catch (error) {
            toast.error(t.COMMON.ERROR_UPDATE_PROGRESS);
        }
    };

    return {
        completedLessons,
        loading,
        toggleLesson,
        refreshProgress: fetchProgress
    };
}