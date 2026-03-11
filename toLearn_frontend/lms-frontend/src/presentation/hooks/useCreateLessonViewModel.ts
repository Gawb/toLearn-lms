import { useState } from "react";
import { HttpLessonRepository } from '@infrastructure/repositories/HttpLessonRepository';
import { CreateLesson } from '@application/use-cases/CreateLesson';
import { useLanguage } from "@presentation/context/LanguageContext";

const repository = new HttpLessonRepository();

export function useCreateLessonViewModel() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { t } = useLanguage();

    const createLesson = async (
        data: { title: string; content: string; videoUrl?: string; courseId: string; moduleId?: string; resourceType?: string },
        token: string
    ): Promise<boolean> => {
        setLoading(true);
        setError(null);
        try {
            const useCase = new CreateLesson(repository);
            await useCase.execute(data, token);
            return true;
        } catch (err) {
            console.error(err);
            setError(t.COMMON.ERROR_SAVE_LESSON);
            return false;
        } finally {
            setLoading(false);
        }
    };

    return { createLesson, loading, error };
}