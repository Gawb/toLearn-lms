import { useState } from 'react';
import { useLanguage } from "@presentation/context/LanguageContext";

export function useMarkLessonComplete() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { t } = useLanguage();

    const markComplete = async (lessonId: string): Promise<boolean> => {
        setLoading(true);
        setError(null);

        try {
            const token = localStorage.getItem('access_token');
            const userId = localStorage.getItem('user_id');

            if (!token || !userId) {
                setError(t.COMMON.ERROR_UNAUTHORIZED);
                return false;
            }

            const response = await fetch(`http://localhost:3000/lessons/${lessonId}/complete`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ userId })
            });

            if (response.ok) {
                return true;
            } else {
                const data = await response.json();
                setError(data.message || t.COMMON.ERROR_MARK_LESSON_COMPLETE);
                return false;
            }
        } catch (err) {
            setError(t.COMMON.ERROR_CONNECTION);
            console.error(err);
            return false;
        } finally {
            setLoading(false);
        }
    };

    return { markComplete, loading, error };
}
