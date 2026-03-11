import { useState, useEffect, useCallback } from "react";
import { useToast } from '@presentation/context/ToastContext';
import { useLanguage } from "@presentation/context/LanguageContext";
import type { Module } from '@domain/models/Module';
import { HttpModuleRepository } from '@infrastructure/repositories/HttpModuleRepository';
import { CreateModule } from '@application/use-cases/CreateModule';
import { UpdateModule } from '@application/use-cases/UpdateModule';
import { DeleteModule } from '@application/use-cases/DeleteModule';

export function useModuleViewModel(courseId?: string) {
    const [modules, setModules] = useState<Module[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const toast = useToast();
    const { t } = useLanguage();

    // Dependencies (could be injected via Context)
    const repository = new HttpModuleRepository();
    const createModuleUC = new CreateModule(repository);
    const updateModuleUC = new UpdateModule(repository);
    const deleteModuleUC = new DeleteModule(repository);

    const fetchModules = useCallback(async () => {
        if (!courseId) return;
        const token = localStorage.getItem('access_token');
        if (!token) return;

        setLoading(true);
        try {
            const data = await repository.getByCourseId(courseId, token);
            setModules(data);
        } catch (err) {
            setError(t.COMMON.ERROR);
            toast.error(t.COMMON.ERROR_LOAD_MODULES);
        } finally {
            setLoading(false);
        }
    }, [courseId, t]);

    const createModule = async (title: string, order: number) => {
        const token = localStorage.getItem('access_token');
        if (!token || !courseId) return false;

        setLoading(true);
        try {
            const result = await createModuleUC.execute({ courseId, title, order }, token);
            if (result) {
                toast.success(t.COMMON.SUCCESS_CREATE_MODULE);
                fetchModules();
                return true;
            }
        } catch (err) {
            setError(t.COMMON.ERROR);
            toast.error(t.COMMON.ERROR_CREATE_MODULE);
        } finally {
            setLoading(false);
        }
        return false;
    };

    const updateModule = async (id: string, title: string, order: number) => {
        const token = localStorage.getItem('access_token');
        if (!token) return false;

        setLoading(true);
        try {
            const result = await updateModuleUC.execute(id, { title, order }, token);
            if (result) {
                toast.success(t.COMMON.SUCCESS_UPDATE_MODULE);
                fetchModules();
                return true;
            }
        } catch (err) {
            setError(t.COMMON.ERROR);
            toast.error(t.COMMON.ERROR_UPDATE_MODULE);
        } finally {
            setLoading(false);
        }
        return false;
    };

    const deleteModule = async (id: string) => {
        const token = localStorage.getItem('access_token');
        if (!token) return false;

        setLoading(true);
        try {
            const success = await deleteModuleUC.execute(id, token);
            if (success) {
                toast.success(t.COMMON.SUCCESS_DELETE_MODULE);
                fetchModules();
                return true;
            }
        } catch (err) {
            setError(t.COMMON.ERROR);
            toast.error(t.COMMON.ERROR_DELETE_MODULE);
        } finally {
            setLoading(false);
        }
        return false;
    };

    const updateWeights = async (weights: { id: string; weight: number }[]) => {
        const token = localStorage.getItem('access_token');
        if (!token) return false;

        setLoading(true);
        try {
            // Parallel updates using promise all
            // Ideally backend would have a bulk update endpoint
            await Promise.all(weights.map(w =>
                updateModuleUC.execute(w.id, { weight: w.weight } as any, token)
            ));

            toast.success(t.COMMON.SUCCESS_UPDATE_WEIGHTS);
            fetchModules();
            return true;
        } catch (err) {
            setError(t.COMMON.ERROR);
            toast.error(t.COMMON.ERROR_UPDATE_WEIGHTS);
            return false;
        } finally {
            setLoading(false);
        }
    };

    // Initial load
    useEffect(() => {
        fetchModules();
    }, [fetchModules]);

    return {
        modules,
        loading,
        error,
        createModule,
        updateModule,
        deleteModule,
        updateWeights, // [NEW] Exported
        refresh: fetchModules
    };
}
