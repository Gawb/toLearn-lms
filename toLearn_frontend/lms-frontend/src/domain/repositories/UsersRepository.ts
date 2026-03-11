import type { User } from "@domain/models/User";

export interface UsersRepository {
    getAll(token: string): Promise<User[]>;
    changeRole(id: string, role: string, token: string): Promise<void>;
    updateUser(id: string, data: Partial<User>, token: string): Promise<User>;
    delete(id: string, token: string): Promise<void>;
}
