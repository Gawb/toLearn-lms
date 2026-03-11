import { useState, useEffect } from "react";
import { HttpEnrollmentRepository } from '@infrastructure/repositories/HttpEnrollmentRepository';
import { GetMyCourses } from '@application/use-cases/GetMyCourses';
import type { EnrolledCourse } from '@domain/repositories/EnrollmentRepository';

const repository = new HttpEnrollmentRepository();

export function useMyCoursesViewModel(token: string | null) {
    const [enrolledCourses, setEnrolledCourses] = useState<EnrolledCourse[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!token) {
            setLoading(false);
            return;
        }

        const fetchCourses = async () => {
            try {
                const useCase = new GetMyCourses(repository);
                const data = await useCase.execute(token);
                setEnrolledCourses(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchCourses();
    }, [token]);

    return { enrolledCourses, loading };
}