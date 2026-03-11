import type { Lesson } from "@domain/models/Lesson";

export interface LessonRepository {
    getByCourseId(courseId: string): Promise<Lesson[]>;
    getById(lessonId: string): Promise<Lesson | null>;
    create(lesson: { title: string, content: string, videoUrl?: string, resourceType?: string, courseId: string, moduleId?: string }, token: string): Promise<void>;
    update(id: string, lesson: { title: string, content: string, videoUrl?: string, resourceType?: string, moduleId?: string }, token: string): Promise<void>;
    delete(id: string, token: string): Promise<void>;
    getCompletedLessons(courseId: string, token: string): Promise<string[]>;
    markAsCompleted(lessonId: string, token: string): Promise<void>;
    markAsIncomplete(lessonId: string, token: string): Promise<void>;
}