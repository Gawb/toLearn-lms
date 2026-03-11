import type { Course } from '@domain/models/Course';
import type { CourseRepository } from '@domain/repositories/CourseRepository';
import { httpClient } from "@infrastructure/http/HttpClient";

export class HttpCourseRepository implements CourseRepository {

    async getAll(token?: string): Promise<Course[]> {
        return httpClient.get<Course[]>('/courses', token);
    }

    async getById(id: string): Promise<Course | null> {
        try {
            return await httpClient.get<Course>(`/courses/${id}`);
        } catch (error) {
            return null;
        }
    }

    async create(courseData: { title: string; description: string; passingThreshold?: number; price?: number }, token: string): Promise<void> {
        await httpClient.post('/courses', courseData, token);
    }

    async update(id: string, courseData: { title: string; description: string; passingThreshold?: number }, token: string): Promise<void> {
        await httpClient.put(`/courses/${id}`, courseData, token);
    }

    async delete(id: string, token: string): Promise<void> {
        await httpClient.delete(`/courses/${id}`, token);
    }

    async changeStatus(id: string, action: 'submit' | 'approve' | 'reject', token: string): Promise<void> {
        await httpClient.post(`/courses/${id}/${action}`, {}, token);
    }

    async assignReviewer(courseId: string, userId: string, token: string): Promise<void> {
        await httpClient.post(`/courses/${courseId}/reviewers`, { userId }, token);
    }
}