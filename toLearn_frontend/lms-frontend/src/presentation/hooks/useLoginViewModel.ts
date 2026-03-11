import { useState } from "react";
import { HttpAuthRepository } from '@infrastructure/repositories/HttpAuthRepository';
import { LoginUser } from '@application/use-cases/LoginUser';
import type { AuthResponse } from '@domain/repositories/AuthRepository';
import { useLanguage } from "@presentation/context/LanguageContext";

const repository = new HttpAuthRepository();

export function useLoginViewModel() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { t } = useLanguage();

    const login = async (email: string, password: string): Promise<AuthResponse | null> => {
        setLoading(true);
        setError(null);
        try {
            const useCase = new LoginUser(repository);
            const authData = await useCase.execute(email, password);
            return authData;
        } catch (err) {
            setError(t.COMMON.ERROR_LOGIN);
            return null;
        } finally {
            setLoading(false);
        }
    };

    return { login, loading, error };
}