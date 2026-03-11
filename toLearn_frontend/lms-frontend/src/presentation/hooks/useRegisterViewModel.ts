
import { useState } from "react";
import { HttpAuthRepository } from '@infrastructure/repositories/HttpAuthRepository';
import { RegisterUser } from '@application/use-cases/RegisterUser';
import { useLanguage } from "@presentation/context/LanguageContext";

const repository = new HttpAuthRepository();

export function useRegisterViewModel() {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { t } = useLanguage();

    const register = async (firstName: string, lastName: string, email: string, password: string): Promise<boolean> => {
        setLoading(true);
        setError(null);
        try {
            const useCase = new RegisterUser(repository);
            await useCase.execute(firstName, lastName, email, password);
            return true;
        } catch (err: any) {
            setError(err.message || t.COMMON.ERROR_REGISTER);
            return false;
        } finally {
            setLoading(false);
        }
    };

    return { register, loading, error };
}
