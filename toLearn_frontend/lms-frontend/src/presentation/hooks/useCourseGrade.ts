
import { useState, useEffect } from "react";
import { HttpEnrollmentRepository } from '@infrastructure/repositories/HttpEnrollmentRepository';
import type { GradeData } from '@domain/repositories/EnrollmentRepository';

const repository = new HttpEnrollmentRepository();

export function useCourseGrade(courseId: string | undefined, token: string | null, refreshTrigger?: number) {
    const [gradeData, setGradeData] = useState<GradeData | null>(null);
    const [loading, setLoading] = useState(false);

    const reloadGrade = async () => {
        if (!courseId || !token) return;
        setLoading(true);
        try {
            const data = await repository.getCourseGrade(courseId, token);
            setGradeData(data);
        } catch (error) {
            console.error("Failed to load grade", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        reloadGrade();
    }, [courseId, token, refreshTrigger]);

    return { gradeData, loading, reloadGrade };
}
