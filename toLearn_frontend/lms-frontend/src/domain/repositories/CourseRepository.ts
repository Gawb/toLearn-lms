import type { Course } from "@domain/models/Course";

export interface CourseRepository {
    getAll(token?: string): Promise<Course[]>;
    getById(id: string): Promise<Course | null>;
    create(course: { title: string; description: string; passingThreshold?: number; price?: number }, token: string): Promise<void>;
    update(id: string, course: { title: string; description: string; passingThreshold?: number }, token: string): Promise<void>;
    delete(id: string, token: string): Promise<void>;
    changeStatus(id: string, action: 'submit' | 'approve' | 'reject', token: string): Promise<void>;
    assignReviewer(courseId: string, userId: string, token: string): Promise<void>;
}