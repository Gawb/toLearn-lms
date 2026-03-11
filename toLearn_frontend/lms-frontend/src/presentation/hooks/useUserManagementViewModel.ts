import { useState, useEffect } from "react";
import type { User } from '@domain/models/User';
import { HttpUsersRepository } from '@infrastructure/repositories/HttpUsersRepository';
import { GetAllUsers } from '@application/use-cases/GetAllUsers';
import { ChangeUserRole } from '@application/use-cases/ChangeUserRole';
import { DeleteUser } from '@application/use-cases/DeleteUser';
import { useToken } from "@presentation/context/AuthContext";
import { useLanguage } from "@presentation/context/LanguageContext";

export const useUserManagementViewModel = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const token = useToken();
    const { t } = useLanguage();

    // Initialiaze dependencies
    const repository = new HttpUsersRepository();
    const getAllUsersUseCase = new GetAllUsers(repository);
    const changeUserRoleUseCase = new ChangeUserRole(repository);
    const deleteUserUseCase = new DeleteUser(repository);

    const loadUsers = async () => {
        if (!token) return;
        try {
            setLoading(true);
            const data = await getAllUsersUseCase.execute(token);
            setUsers(data);
        } catch (err) {
            setError(t.COMMON.ERROR_LOAD_USERS);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, [token]);

    const handleChangeRole = async (id: string, newRole: string) => {
        if (!token) return false;
        try {
            await changeUserRoleUseCase.execute(id, newRole, token);
            await loadUsers(); // Reload to update state
            return true;
        } catch (err) {
            setError(t.COMMON.ERROR_UPDATE_ROLE);
            return false;
        }
    };

    const handleDeleteUser = async (id: string) => {
        if (!token) return false;
        try {
            await deleteUserUseCase.execute(id, token);
            await loadUsers(); // Reload to update state
            return true;
        } catch (err) {
            setError(t.COMMON.ERROR_DELETE_USER);
            return false;
        }
    };

    return {
        users,
        loading,
        error,
        handleChangeRole,
        handleDeleteUser
    };
};
