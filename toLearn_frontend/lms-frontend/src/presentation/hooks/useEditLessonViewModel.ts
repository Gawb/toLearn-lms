import { useState, useEffect } from "react";
import { HttpLessonRepository } from '@infrastructure/repositories/HttpLessonRepository';
import type { Lesson } from '@domain/models/Lesson';
import { useLanguage } from "@presentation/context/LanguageContext";

const repository = new HttpLessonRepository();

export function useEditLessonViewModel(lessonId: string | undefined) {
    const [lesson, setLesson] = useState<Lesson | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { t } = useLanguage();

    useEffect(() => {
        if (!lessonId) return;

        const fetchLesson = async () => {
            setLoading(true);
            setError(null);
            try {
                const data = await repository.getById(lessonId);
                setLesson(data);
            } catch (err: any) {
                setError(err.message || t.COMMON.ERROR_LOAD_LESSON);
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchLesson();
    }, [lessonId]);

    return { lesson, loading, error };
}
