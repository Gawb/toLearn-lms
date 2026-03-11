import type { User } from '@domain/models/User';
import type { UsersRepository } from '@domain/repositories/UsersRepository';
import { httpClient } from "@infrastructure/http/HttpClient";

export class HttpUsersRepository implements UsersRepository {

    async getAll(token: string): Promise<User[]> {
        return await httpClient.get<User[]>('/users', token);
    }

    async changeRole(id: string, role: string, token: string): Promise<void> {
        await httpClient.patch(`/users/${id}/role`, { role: role.toUpperCase() }, token);
    }

    async updateUser(id: string, data: Partial<User>, token: string): Promise<User> {
        return await httpClient.patch<User>(`/users/${id}`, data, token);
    }

    async delete(id: string, token: string): Promise<void> {
        await httpClient.delete(`/users/${id}`, token);
    }
}
