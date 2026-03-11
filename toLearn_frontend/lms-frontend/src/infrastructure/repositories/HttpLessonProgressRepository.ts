import type { LessonProgressRepository } from '@domain/repositories/LessonProgressRepository';
import { httpClient } from "@infrastructure/http/HttpClient";

export class HttpLessonProgressRepository implements LessonProgressRepository {

    async toggleProgress(lessonId: string, token: string): Promise<boolean> {
        const data = await httpClient.post<boolean>('/progress/toggle', { lessonId }, token);
        return !!data;
    }

    async getCompletedLessons(courseId: string, token: string): Promise<string[]> {
        try {
            return await httpClient.get<string[]>(`/progress/${courseId}`, token);
        } catch (error) {
            return [];
        }
    }
}