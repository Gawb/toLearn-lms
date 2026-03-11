import type { EnrollmentRepository, EnrolledCourse, Enrollment, GradeData } from '@domain/repositories/EnrollmentRepository';
import { httpClient } from "@infrastructure/http/HttpClient";

export class HttpEnrollmentRepository implements EnrollmentRepository {

    async enroll(courseId: string, token: string): Promise<boolean> {
        try {
            await httpClient.post('/enrollments', { courseId }, token);
            return true;
        } catch (error) {
            return false;
        }
    }

    async checkStatus(courseId: string, token: string): Promise<Enrollment | null> {
        try {
            const data = await httpClient.get<Enrollment>(`/enrollments/check/${courseId}`, token);
            return data || null;
        } catch (error) {
            return null;
        }
    }

    async getMyCourses(token: string): Promise<EnrolledCourse[]> {
        try {
            return await httpClient.get<EnrolledCourse[]>('/enrollments/my-courses', token);
        } catch (error) {
            return [];
        }
    }

    async getCourseGrade(courseId: string, token: string): Promise<GradeData | null> {
        try {
            return await httpClient.get<GradeData>(`/enrollments/${courseId}/grade`, token);
        } catch (error) {
            return null;
        }
    }
}