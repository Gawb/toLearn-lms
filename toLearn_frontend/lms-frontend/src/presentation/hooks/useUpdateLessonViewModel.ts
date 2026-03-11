import { useState } from "react";
import { HttpLessonRepository } from '@infrastructure/repositories/HttpLessonRepository';
import { useLanguage } from "@presentation/context/LanguageContext";

const repository = new HttpLessonRepository();

export function useUpdateLessonViewModel() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { t } = useLanguage();

    const updateLesson = async (
        id: string,
        data: { title: string; content: string; videoUrl?: string; resourceType?: string; moduleId?: string },
        token: string
    ): Promise<boolean> => {
        setLoading(true);
        setError(null);
        try {
            await repository.update(id, data, token);
            return true;
        } catch (err) {
            console.error(err);
            setError(t.COMMON.ERROR_UPDATE_LESSON);
            return false;
        } finally {
            setLoading(false);
        }
    };

    return { updateLesson, loading, error };
}
