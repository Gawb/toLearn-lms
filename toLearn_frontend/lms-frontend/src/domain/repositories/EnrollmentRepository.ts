import type { Course } from "@domain/models/Course";

export interface EnrolledCourse {
    course: Course;
    enrolledAt: string;
}

export interface Enrollment {
    id: string;
    status: 'ACTIVE' | 'COMPLETED';
    enrolledAt: string;
    // Add other fields if needed
}

export interface GradeDetail {
    moduleId: string;
    moduleTitle: string;
    evaluationTitle: string;
    weight: number;
    score: number;
    maxScore: number;
    percentage: number;
    completed: boolean;
}

export interface GradeData {
    currentGrade: number;
    maxPossibleGrade: number;
    details: GradeDetail[];
}

export interface EnrollmentRepository {
    enroll(courseId: string, token: string): Promise<boolean>;
    checkStatus(courseId: string, token: string): Promise<Enrollment | null>;
    getMyCourses(token: string): Promise<EnrolledCourse[]>;
    getCourseGrade(courseId: string, token: string): Promise<GradeData | null>;
}