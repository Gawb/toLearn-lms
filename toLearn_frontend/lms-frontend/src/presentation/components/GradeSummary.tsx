// GradeSummary.tsx
import { useLanguage } from '@presentation/context/LanguageContext';

interface GradeDetail {
    moduleId: string;
    moduleTitle: string;
    evaluationTitle: string;
    weight: number;
    score: number;
    maxScore: number;
    percentage: number;
    completed: boolean;
}

interface GradeData {
    currentGrade: number;
    maxPossibleGrade: number;
    details: GradeDetail[];
}

interface GradeSummaryProps {
    gradeData: GradeData | null;
    loading: boolean;
}

export function GradeSummary({ gradeData, loading }: GradeSummaryProps) {
    const { t } = useLanguage();
    const getGradeColor = (grade: number) => {
        if (grade >= 90) return "text-green-400";
        if (grade >= 70) return "text-blue-400";
        if (grade >= 50) return "text-yellow-400";
        return "text-red-400";
    };

    if (loading) {
        return (
            <div className="bg-background-card p-6 rounded-lg border border-background-border mb-8">
                <div className="text-center text-gray-400">
                    {t.COMMON.LOADING}
                </div>
            </div>
        );
    }

    if (!gradeData || gradeData?.details?.length === 0) {
        return null;
    }

    return (
        <div className="bg-background-card p-6 rounded-lg border border-background-border mb-8">
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-200">{t.EVALUATION.ACADEMIC_PERFORMANCE}</h3>
                <div className="text-right">
                    <span className="text-sm text-gray-400 block">{t.EVALUATION.WEIGHTED_AVERAGE}</span>
                    <span className={`text-3xl font-bold ${getGradeColor(gradeData.currentGrade)}`}>
                        {Math.round(gradeData.currentGrade)}%
                    </span>
                </div>
            </div>

            <div className="space-y-3">
                {gradeData.details.map((detail) => (
                    <div key={detail.moduleId} className="bg-background-input p-3 rounded flex justify-between items-center">
                        <div>
                            <div className="text-sm font-bold text-gray-300">{detail.moduleTitle}</div>
                            <div className="text-xs text-gray-500">
                                {detail.evaluationTitle} • {t.EVALUATION.WEIGHT}: {detail.weight}%
                            </div>
                        </div>
                        <div className="text-right">
                            {detail.completed ? (
                                <>
                                    <div className={`font-bold ${getGradeColor(detail.percentage)}`}>
                                        {Math.round(detail.percentage)}%
                                    </div>
                                    <div className="text-xs text-gray-500">
                                        {detail.score}/{detail.maxScore} {t.EVALUATION.PTS}
                                    </div>
                                </>
                            ) : (
                                <span className="text-xs text-gray-600 bg-gray-800 px-2 py-1 rounded">
                                    {t.EVALUATION.PENDING}
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
