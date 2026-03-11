
import type { Module } from "@domain/models/Module";

export interface CreateModuleParams {
    title: string;
    courseId: string;
    order?: number;
    weight?: number;
}

export interface UpdateModuleParams {
    title?: string;
    order?: number;
    weight?: number;
}

export interface ModuleRepository {
    create(data: CreateModuleParams, token: string): Promise<Module | null>;
    update(id: string, data: UpdateModuleParams, token: string): Promise<Module | null>;
    delete(id: string, token: string): Promise<boolean>;
    getByCourseId(courseId: string, token: string): Promise<Module[]>;
}
