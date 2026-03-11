import { useState, useEffect } from "react";
import { Modal } from "./ui/Modal";
import { EvaluationForm } from "./forms/EvaluationForm";
import { useEvaluationManagementViewModel } from '@presentation/hooks/useEvaluationManagementViewModel';
import { useToken } from '@presentation/context/AuthContext';
import { HttpEvaluationRepository } from '@infrastructure/repositories/HttpEvaluationRepository';
import type { Evaluation } from '@domain/models/Evaluation';
import type { CreateEvaluationDto, UpdateEvaluationDto } from '@domain/dtos/EvaluationDto';
import { useLanguage } from '@presentation/context/LanguageContext';

interface ManageEvaluationModalProps {
    isOpen: boolean;
    onClose: () => void;
    moduleId: string;
    existingEvaluationId?: string;
    onSuccess: () => void;
}

const evalRepo = new HttpEvaluationRepository();

export function ManageEvaluationModal({ isOpen, onClose, moduleId, existingEvaluationId, onSuccess }: ManageEvaluationModalProps) {
    const { t } = useLanguage();
    const { createEvaluation, updateEvaluation, loading: saving, error } = useEvaluationManagementViewModel();
    const token = useToken();
    const [initialValues, setInitialValues] = useState<Partial<Evaluation> | undefined>(undefined);
    const [loadingData, setLoadingData] = useState(false);

    useEffect(() => {
        if (isOpen && existingEvaluationId && token) {
            setLoadingData(true);
            evalRepo.getById(existingEvaluationId, token).then((data: Evaluation | null) => {
                if (data) setInitialValues(data);
                setLoadingData(false);
            });
        } else {
            setInitialValues(undefined);
        }
    }, [isOpen, existingEvaluationId, token]);

    const handleSubmit = async (data: Omit<CreateEvaluationDto, 'moduleId'>) => {
        let success = false;

        if (existingEvaluationId) {
            success = await updateEvaluation(existingEvaluationId, data as UpdateEvaluationDto);
        } else {
            success = await createEvaluation({ ...data, moduleId });
        }

        if (success) {
            onSuccess();
            onClose();
        }
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={existingEvaluationId ? t.EVALUATION.EDIT_QUIZ : t.EVALUATION.CREATE_QUIZ} size="full">
            {loadingData ? (
                <div className="text-white text-center py-8">{t.COMMON.LOADING}</div>
            ) : (
                <EvaluationForm
                    initialValues={initialValues}
                    onSubmit={handleSubmit}
                    onCancel={onClose}
                    isLoading={saving}
                />
            )}
            {error && <div className="text-red-500 text-sm mt-2 text-center">{error}</div>}
        </Modal>
    );
}
