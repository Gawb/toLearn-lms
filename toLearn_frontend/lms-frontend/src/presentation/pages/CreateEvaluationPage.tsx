import { useNavigate, useParams } from "react-router-dom";
import { useEvaluationManagementViewModel } from '@presentation/hooks/useEvaluationManagementViewModel';
import { EvaluationForm } from '@presentation/components/forms/EvaluationForm';
import { AppIcons } from '@presentation/assets/icons/AppIcons';
import { useLanguage } from '@presentation/context/LanguageContext';

export default function CreateEvaluationPage() {
    const { t } = useLanguage();
    const { courseId, moduleId } = useParams();
    const navigate = useNavigate();
    const { createEvaluation, loading } = useEvaluationManagementViewModel();

    const handleSubmit = async (data: any) => {
        // Enriched payload with relation IDs
        const payload = {
            ...data,
            moduleId
        };

        const success = await createEvaluation(payload);
        if (success) {
            navigate(`/courses/${courseId}`);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="bg-background-card/80 backdrop-blur-sm p-2 rounded-xl shadow-2xl w-full max-w-[95vw] border border-background-border">
                <div className="p-6 pb-2">
                    <h2 className="text-3xl font-bold text-center mb-2 text-primary flex items-center justify-center gap-3">
                        {AppIcons.CERTIFICATE}
                        {t.EVALUATION.CREATE_TITLE}
                    </h2>
                    <p className="text-center text-gray-400 mb-6">{t.EVALUATION.CREATE_DESC}</p>
                </div>

                <EvaluationForm
                    onSubmit={handleSubmit}
                    onCancel={() => navigate(`/courses/${courseId}`)}
                    isLoading={loading}
                />
            </div>
        </div>
    );
}
