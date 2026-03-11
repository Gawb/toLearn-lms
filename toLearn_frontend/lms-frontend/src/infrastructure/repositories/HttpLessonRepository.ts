import type { Lesson } from '@domain/models/Lesson';
import type { LessonRepository } from '@domain/repositories/LessonRepository';
import { httpClient } from "@infrastructure/http/HttpClient";

export class HttpLessonRepository implements LessonRepository {

    async getByCourseId(courseId: string): Promise<Lesson[]> {
        try {
            return await httpClient.get<Lesson[]>(`/lessons/course/${courseId}`);
        } catch (error) {
            console.error("Error fetching course lessons:", error);
            return [];
        }
    }

    async getById(lessonId: string): Promise<Lesson | null> {
        try {
            return await httpClient.get<Lesson>(`/lessons/${lessonId}`);
        } catch (error) {
            return null;
        }
    }

    async create(lesson: { title: string, content: string, videoUrl?: string, resourceType?: string, courseId: string, moduleId?: string }, token: string): Promise<void> {
        // Backend rejects courseId in body (infers it from module), so we exclude it here
        const { courseId, ...lessonData } = lesson;
        await httpClient.post('/lessons', lessonData, token);
    }

    async update(id: string, lesson: { title: string, content: string, videoUrl?: string, resourceType?: string, moduleId?: string }, token: string): Promise<void> {
        await httpClient.patch(`/lessons/${id}`, lesson, token);
    }

    async delete(id: string, token: string): Promise<void> {
        await httpClient.delete(`/lessons/${id}`, token);
    }

    async getCompletedLessons(courseId: string, token: string): Promise<string[]> {
        try {
            const data = await httpClient.get<{ completedLessons: string[] }>(`/progress/${courseId}`, token);
            return data.completedLessons || [];
        } catch (error) {
            console.error("Error fetching completed lessons:", error);
            return [];
        }
    }

    async markAsCompleted(lessonId: string, token: string): Promise<void> {
        await httpClient.post(`/progress/lessons/${lessonId}/complete`, {}, token);
    }

    async markAsIncomplete(lessonId: string, token: string): Promise<void> {
        await httpClient.delete(`/progress/lessons/${lessonId}/complete`, token);
    }
}