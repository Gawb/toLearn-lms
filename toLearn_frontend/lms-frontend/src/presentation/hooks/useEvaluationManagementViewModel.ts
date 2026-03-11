import { useMemo, useState } from 'react';
import { HttpEvaluationRepository } from '@infrastructure/repositories/HttpEvaluationRepository';
import { useToken } from '@presentation/context/AuthContext';
import { DeleteEvaluation } from '@application/use-cases/DeleteEvaluation';
import type { CreateEvaluationDto, UpdateEvaluationDto } from '@domain/dtos/EvaluationDto';
import { useToast } from '@presentation/context/ToastContext';
import { useLanguage } from '@presentation/context/LanguageContext';

export function useEvaluationManagementViewModel() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const toast = useToast();
    const token = useToken();
    const { t } = useLanguage();

    // Clean Architecture: Inject repository instances
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const repository = useMemo(() => new HttpEvaluationRepository(), []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const deleteUseCase = useMemo(() => new DeleteEvaluation(repository), [repository]);

    const createEvaluation = async (data: CreateEvaluationDto) => {
        if (!token) {
            setError(t.COMMON.ERROR_UNAUTHORIZED);
            toast.error(t.COMMON.ERROR_UNAUTHORIZED);
            return false;
        }
        setLoading(true);
        setError(null);
        try {
            await repository.create(data, token);
            toast.success(t.COMMON.SUCCESS_SAVE_EVALUATION);
            return true;
        } catch (err: any) {
            console.error(err);
            const msg = err.message || t.COMMON.ERROR;
            setError(msg);
            toast.error(msg);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const updateEvaluation = async (id: string, data: UpdateEvaluationDto) => {
        if (!token) {
            setError(t.COMMON.ERROR_UNAUTHORIZED);
            toast.error(t.COMMON.ERROR_UNAUTHORIZED);
            return false;
        }
        setLoading(true);
        setError(null);
        try {
            await repository.update(id, data, token);
            toast.success(t.COMMON.SUCCESS_UPDATE_EVALUATION);
            return true;
        } catch (err: any) {
            console.error(err);
            const msg = err.message || t.COMMON.ERROR;
            setError(msg);
            toast.error(msg);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const deleteEvaluation = async (id: string) => {
        if (!token) return false;

        setLoading(true);
        setError(null);
        try {
            await deleteUseCase.execute(id, token);
            toast.success(t.COMMON.SUCCESS_DELETE_EVALUATION);
            return true;
        } catch (err: any) {
            console.error(err);
            const msg = err.message || t.COMMON.ERROR;
            setError(msg);
            toast.error(msg);
            return false;
        } finally {
            setLoading(false);
        }
    };

    return {
        createEvaluation,
        updateEvaluation,
        deleteEvaluation,
        loading,
        error
    };
}
