import { useState } from 'react';
import { useToast } from '@presentation/context/ToastContext';
import { HttpLessonRepository } from '@infrastructure/repositories/HttpLessonRepository';
import { DeleteLesson } from '@application/use-cases/DeleteLesson';
import { useLanguage } from '@presentation/context/LanguageContext';
// We can include Create/Update here later to unify

export function useLessonManagementViewModel() {
    const [loading, setLoading] = useState(false);
    const toast = useToast();
    const { t } = useLanguage();

    const repository = new HttpLessonRepository();
    const deleteLessonUseCase = new DeleteLesson(repository);

    const deleteLesson = async (id: string) => {
        const token = localStorage.getItem('access_token');
        if (!token) {
            toast.error(t.COMMON.ERROR_UNAUTHORIZED);
            return false;
        }

        setLoading(true);
        try {
            await deleteLessonUseCase.execute(id, token);
            toast.success(t.COMMON.SUCCESS_DELETE_LESSON);
            return true;
        } catch (error) {
            console.error(error);
            toast.error(t.COMMON.ERROR_DELETE_LESSON);
            return false;
        } finally {
            setLoading(false);
        }
    };

    return { deleteLesson, loading };
}
