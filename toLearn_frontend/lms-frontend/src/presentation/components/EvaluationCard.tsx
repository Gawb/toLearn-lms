
import { useTakeEvaluationViewModel } from '@presentation/hooks/useTakeEvaluationViewModel';
import { AppIcons } from '@presentation/assets/icons/AppIcons';
import { useLanguage } from '@presentation/context/LanguageContext';
import { Button } from "@presentation/components/ui/Button";

interface EvaluationCardProps {
    evaluationId: string;
    token: string | null;
    isEnrolled: boolean;
    areLessonsCompleted?: boolean;
    onCompleted?: () => void;
    isAdminOrAuthor?: boolean;
}

export function EvaluationCard({ evaluationId, token, isEnrolled, areLessonsCompleted = true, onCompleted, isAdminOrAuthor = false }: EvaluationCardProps) {
    const { t } = useLanguage();
    const {
        evaluation,
        loading,
        submitting,
        error,
        result,
        selectedAnswers,
        selectAnswer,
        submitQuiz,
        retryQuiz
    } = useTakeEvaluationViewModel(evaluationId, token);


    // Note: Removed useEffect that auto-called onCompleted to allow user to see result

    if (!isEnrolled && !isAdminOrAuthor) {
        return (
            <div className="bg-background-card p-12 rounded-lg border border-background-border text-center flex flex-col items-center gap-4">
                <div className="text-gray-500">{AppIcons.LOCK}</div>
                <h3 className="text-xl font-bold text-gray-300">{t.EVALUATION.EVALUATION_LOCKED}</h3>
                <p className="text-gray-400">{t.EVALUATION.MUST_ENROLL}</p>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="bg-background-card p-6 rounded-lg border border-background-border text-center text-gray-400">
                {t.COMMON.LOADING}
            </div>
        );
    }

    if (error || !evaluation) {
        return (
            <div className="bg-background-card p-6 rounded-lg border border-background-border text-center text-red-400">
                {error || t.COMMON.ERROR}
            </div>
        );
    }



    if (!areLessonsCompleted && !isAdminOrAuthor) {
        return (
            <div className="bg-background-card p-12 rounded-lg border border-background-border text-center flex flex-col items-center gap-4">
                <div className="text-yellow-500/50">{AppIcons.LOCK}</div>
                <h3 className="text-xl font-bold text-gray-300">{t.EVALUATION.EVALUATION_LOCKED}</h3>
                <p className="text-gray-400">{t.EVALUATION.COMPLETE_LESSONS_FIRST}</p>
            </div>
        );
    }

    // Result View
    if (result) {
        return (
            <div className="bg-background-card p-8 rounded-lg border border-background-border text-center flex flex-col items-center gap-6">
                <div className={`${result.passed ? 'text-green-500' : 'text-red-500'} scale-150`}>
                    {result.passed ? AppIcons.CHECK : AppIcons.ERROR}
                </div>

                <div>
                    <h2 className="text-2xl font-bold mb-2">
                        {result.passed ? t.EVALUATION.QUIZ_APPROVED : t.EVALUATION.QUIZ_FAILED}
                    </h2>
                    <p className="text-gray-400">
                        {t.EVALUATION.SCORE_DISPLAY.replace('{score}', result.score.toString()).replace('{max}', result.maxScore.toString())}
                    </p>
                </div>

                <div className="bg-background-input p-4 rounded-lg w-full max-w-sm">
                    <div className="flex justify-between items-center mb-1">
                        <span className="text-xs uppercase text-gray-500 font-bold">{t.EVALUATION.GRADE}</span>
                        <span className={`font-bold ${result.passed ? 'text-green-400' : 'text-red-400'}`}>
                            {Math.round((result.score / result.maxScore) * 100)}%
                        </span>
                    </div>
                    <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                        <div
                            className={`h-full ${result.passed ? 'bg-green-500' : 'bg-red-500'}`}
                            style={{ width: `${(result.score / result.maxScore) * 100}%` }}
                        />
                    </div>
                </div>

                <div className="flex gap-4">
                    {!result.passed && (
                        <Button
                            onClick={retryQuiz}
                            variant="outline"
                            icon={AppIcons.ROCKET}
                        >
                            {t.EVALUATION.RETAKE}
                        </Button>
                    )}

                    {result.passed && (
                        <Button
                            onClick={() => {
                                if (onCompleted) onCompleted();
                                window.scrollTo(0, 0);
                            }}
                            variant="primary"
                        >
                            {t.EVALUATION.CONTINUE}
                        </Button>
                    )}
                </div>
            </div>
        );
    }

    // Quiz View
    return (
        <div className="space-y-6">
            <div className="bg-background-card p-6 rounded-lg border border-background-border">
                <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
                    {AppIcons.GRADUATION} {evaluation.title}
                </h2>
                <div className="text-gray-400 text-sm flex gap-4">
                    <span>{t.EVALUATION.QUESTIONS_COUNT.replace('{count}', (evaluation.questions?.length || 0).toString())}</span>
                    <span>{t.EVALUATION.PASSING_THRESHOLD.replace('{threshold}', evaluation.passingThreshold.toString())}</span>
                </div>
            </div>

            <div className="space-y-6">
                {evaluation.questions?.map((question, index) => (
                    <div key={question.id} className="bg-background-card p-6 rounded-lg border border-background-border">
                        <h3 className="text-lg font-bold mb-4 flex gap-3">
                            <span className="text-blue-500">{(index + 1) < 10 ? `0${index + 1}` : index + 1}.</span>
                            {question.content}
                        </h3>

                        <div className="space-y-3 pl-8">
                            {question.answers?.map((answer) => (
                                <button
                                    key={answer.id}
                                    onClick={() => selectAnswer(question.id, answer.id)}
                                    className={`w-full text-left p-4 rounded-lg border transition flex items-center gap-3 group ${selectedAnswers[question.id] === answer.id
                                        ? 'bg-blue-600/20 border-blue-500 text-white'
                                        : 'bg-background-input border-transparent hover:border-gray-600 text-gray-300'
                                        }`}
                                >
                                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${selectedAnswers[question.id] === answer.id
                                        ? 'border-blue-500'
                                        : 'border-gray-500 group-hover:border-gray-400'
                                        }`}>
                                        {selectedAnswers[question.id] === answer.id && (
                                            <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                                        )}
                                    </div>
                                    <span>{answer.content}</span>
                                </button>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="flex justify-end pt-4">
                <Button
                    onClick={submitQuiz}
                    disabled={submitting || (evaluation.questions ? Object.keys(selectedAnswers).length < evaluation.questions.length : true)}
                    className={submitting ? "opacity-75 cursor-not-allowed" : ""}
                    variant="primary"
                    icon={AppIcons.CHECK}
                >
                    {submitting ? t.EVALUATION.SUBMITTING : t.EVALUATION.SUBMIT_ANSWERS}
                </Button>
            </div>
        </div>
    );
}
