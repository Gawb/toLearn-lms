import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useEditLessonViewModel } from '@presentation/hooks/useEditLessonViewModel';
import { useUpdateLessonViewModel } from '@presentation/hooks/useUpdateLessonViewModel';
import { useModuleViewModel } from '@presentation/hooks/useModuleViewModel';
import { useToken } from '@presentation/context/AuthContext';
import Toast from '@presentation/components/Toast';
import { useLanguage } from '@presentation/context/LanguageContext';
import { LessonForm } from '@presentation/components/forms/LessonForm';

export default function EditLessonPage() {
    const { t } = useLanguage();
    const { courseId, lessonId } = useParams();
    const navigate = useNavigate();
    const token = useToken();

    const { lesson, loading } = useEditLessonViewModel(lessonId);
    const { modules } = useModuleViewModel(courseId);
    const { updateLesson, loading: saving, error: saveError } = useUpdateLessonViewModel();

    const [toastState, setToastState] = useState<{ isOpen: boolean; message: string; type: 'success' | 'error' | 'warning' }>({ isOpen: false, message: "", type: 'success' });

    const handleSubmit = async (data: { title: string; content: string; videoUrl: string; resourceType: string; moduleId?: string }) => {
        if (!token) {
            setToastState({ isOpen: true, message: t.AUTH.MUST_LOGIN, type: 'warning' });
            return;
        }

        if (!lessonId || !courseId) {
            setToastState({ isOpen: true, message: t.COMMON.ERROR, type: 'error' });
            return;
        }

        const success = await updateLesson(lessonId, data, token);

        if (success) {
            if (success) {
                setToastState({ isOpen: true, message: t.LESSON.UPDATE_SUCCESS, type: 'success' });
                setTimeout(() => navigate(`/courses/${courseId}`), 1500);
            } else {
                setToastState({ isOpen: true, message: saveError || t.LESSON.UPDATE_ERROR, type: 'error' });
            }
        };

    };

    if (loading) return <div className="text-white text-center mt-10">{t.COMMON.LOADING}</div>;
    if (!lesson) return <div className="text-white text-center mt-10">{t.LESSON.NOT_FOUND}</div>;

    return (
        <div className="min-h-screen bg-background flex items-center justify-center p-6">
            <LessonForm
                initialValues={{
                    title: lesson.title,
                    content: lesson.content,
                    videoUrl: lesson.videoUrl || '',
                    resourceType: lesson.resourceType || 'video',
                    moduleId: lesson.moduleId
                }}
                onSubmit={handleSubmit}
                onCancel={() => navigate(`/courses/${courseId}`)}
                isLoading={saving}
                submitText={t.LESSON.UPDATE_BTN}
                titleText={t.LESSON.EDIT_LESSON_TITLE}
                modules={modules}
            />

            <Toast
                isOpen={toastState.isOpen}
                onClose={() => {
                    setToastState({ isOpen: false, message: '', type: 'success' });
                }}
                message={toastState.message}
                type={toastState.type}
            />
        </div>
    );
}
