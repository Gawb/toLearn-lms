
import { useState, useEffect } from "react";
import type { Evaluation } from '@domain/models/Evaluation';
import type { EvaluationResult } from '@domain/models/EvaluationResult';
import { HttpEvaluationRepository } from '@infrastructure/repositories/HttpEvaluationRepository';
import { useLanguage } from "@presentation/context/LanguageContext";

export function useTakeEvaluationViewModel(evaluationId: string | undefined, token: string | null) {
    const [evaluation, setEvaluation] = useState<Evaluation | null>(null);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [result, setResult] = useState<EvaluationResult | null>(null);
    const { t } = useLanguage();

    // State to track selected answers: Map<questionId, answerId>
    const [selectedAnswers, setSelectedAnswers] = useState<Record<string, string>>({});

    const repository = new HttpEvaluationRepository();

    useEffect(() => {
        if (evaluationId && token) {
            loadEvaluation(evaluationId, token);
        } else {
            setEvaluation(null);
            setResult(null);
            setSelectedAnswers({});
        }
    }, [evaluationId, token]);

    const loadEvaluation = async (id: string, token: string) => {
        setLoading(true);
        setError(null);
        try {
            // Check if we need to load it (if it's not passed or if we need details)
            // Repository fetches details including questions
            const data = await repository.getById(id, token);
            setEvaluation(data);
            setResult(null); // Reset result on new load
            setSelectedAnswers({});
        } catch (err) {
            setError(t.COMMON.ERROR_LOAD_EVALUATION);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectAnswer = (questionId: string, answerId: string) => {
        setSelectedAnswers(prev => ({
            ...prev,
            [questionId]: answerId
        }));
    };

    const submitQuiz = async () => {
        if (!evaluation || !token) return;

        setSubmitting(true);
        try {
            const formattedAnswers = Object.entries(selectedAnswers).map(([qId, aId]) => ({
                questionId: qId,
                answerId: aId
            }));

            const res = await repository.submitQuiz(evaluation.id, formattedAnswers, token);
            if (res) {
                setResult(res);
            } else {
                setError(t.COMMON.ERROR_SUBMIT_QUIZ);
            }
        } catch (err) {
            setError(t.COMMON.ERROR_SUBMIT_QUIZ);
        } finally {
            setSubmitting(false);
        }
    };

    const retryQuiz = () => {
        setResult(null);
        setSelectedAnswers({});
    };

    return {
        evaluation,
        loading,
        submitting,
        error,
        result,
        selectedAnswers,
        selectAnswer: handleSelectAnswer,
        submitQuiz,
        retryQuiz
    };
}
