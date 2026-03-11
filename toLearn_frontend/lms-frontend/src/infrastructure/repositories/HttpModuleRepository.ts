import type { Module } from '@domain/models/Module';
import type { CreateModuleParams, ModuleRepository, UpdateModuleParams } from '@domain/repositories/ModuleRepository';
import { httpClient } from "@infrastructure/http/HttpClient";

export class HttpModuleRepository implements ModuleRepository {
    async create(data: CreateModuleParams, token: string): Promise<Module | null> {
        try {
            return await httpClient.post<Module>('/modules', data, token);
        } catch (error) {
            console.error("Error creating module:", error);
            return null;
        }
    }

    async update(id: string, data: UpdateModuleParams, token: string): Promise<Module | null> {
        try {
            return await httpClient.patch<Module>(`/modules/${id}`, data, token);
        } catch (error) {
            console.error("Error updating module:", error);
            return null;
        }
    }

    async delete(id: string, token: string): Promise<boolean> {
        try {
            await httpClient.delete(`/modules/${id}`, token);
            return true;
        } catch (error) {
            console.error("Error deleting module:", error);
            return false;
        }
    }

    async getByCourseId(courseId: string, token: string): Promise<Module[]> {
        try {
            return await httpClient.get<Module[]>(`/modules/course/${courseId}`, token);
        } catch (error) {
            console.error("Error fetching course modules:", error);
            // If error is 401, maybe we should return empty but UI might handle differently?
            return [];
        }
    }
}
