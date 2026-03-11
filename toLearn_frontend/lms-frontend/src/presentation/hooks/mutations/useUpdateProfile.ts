import { useMutation, useQueryClient } from '@tanstack/react-query';
import { HttpUsersRepository } from '@infrastructure/repositories/HttpUsersRepository';
import { useAuth } from '@presentation/context/AuthContext';
import type { User } from '@domain/models/User';
import { useToast } from '@presentation/context/ToastContext';
import { useLanguage } from '@presentation/context/LanguageContext';

const usersRepository = new HttpUsersRepository();

export function useUpdateProfile() {
    const { t } = useLanguage();
    const { token, refreshProfile } = useAuth();
    const queryClient = useQueryClient();
    const { success, error } = useToast();

    return useMutation({
        mutationFn: async ({ id, data }: { id: string; data: Partial<User> }) => {
            if (!token) throw new Error("No token available");
            return await usersRepository.updateUser(id, data, token);
        },
        onSuccess: async () => {
            success(t.PROFILE?.UPDATED_SUCCESS || "Perfil actualizado con éxito");
            await refreshProfile();
            queryClient.invalidateQueries({ queryKey: ['users'] });
        },
        onError: (err) => {
            console.error("Failed to update profile", err);
            error(t.PROFILE?.ERROR_UPDATE || "Error al actualizar perfil");
        }
    });
}
