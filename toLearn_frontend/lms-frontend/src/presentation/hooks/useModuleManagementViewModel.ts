
import { useState } from "react";

import { HttpModuleRepository } from '@infrastructure/repositories/HttpModuleRepository';
import { useLanguage } from "@presentation/context/LanguageContext";

export function useModuleManagementViewModel(token: string | null, onModulesUpdated?: () => void) {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { t } = useLanguage();

    const repository = new HttpModuleRepository();

    const createModule = async (title: string, courseId: string, weight?: number) => {
        if (!token) return false;
        setLoading(true);
        setError(null);
        try {
            // Default order/weight could be managed by backend or calculated here
            // For now let's just send title/courseId
            const result = await repository.create({ title, courseId, weight }, token);
            if (result) {
                if (onModulesUpdated) onModulesUpdated();
                return true;
            } else {
                setError(t.COMMON.ERROR_CREATE_MODULE);
                return false;
            }
        } catch (err) {
            setError(t.COMMON.ERROR_CREATE_MODULE);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const updateModule = async (id: string, title: string, weight?: number) => {
        if (!token) return false;
        setLoading(true);
        setError(null);
        try {
            const result = await repository.update(id, { title, weight }, token);
            if (result) {
                if (onModulesUpdated) onModulesUpdated();
                return true;
            } else {
                setError(t.COMMON.ERROR_UPDATE_MODULE);
                return false;
            }
        } catch (err) {
            setError(t.COMMON.ERROR_UPDATE_MODULE);
            return false;
        } finally {
            setLoading(false);
        }
    };

    const deleteModule = async (id: string) => {
        if (!token) return false;
        setLoading(true);
        setError(null);
        try {
            const result = await repository.delete(id, token);
            if (result) {
                if (onModulesUpdated) onModulesUpdated();
                return true;
            } else {
                setError(t.COMMON.ERROR_DELETE_MODULE);
                return false;
            }
        } catch (err) {
            setError(t.COMMON.ERROR_DELETE_MODULE);
            return false;
        } finally {
            setLoading(false);
        }
    };

    return {
        loading,
        error,
        createModule,
        updateModule,
        deleteModule
    };
}
