import { useState, useEffect, useMemo } from 'react';
import { useLessonProgressViewModel } from '@presentation/hooks/useLessonProgressViewModel';
import { GetCourseById } from '@application/use-cases/GetCourseById';
import { HttpCourseRepository } from '@infrastructure/repositories/HttpCourseRepository';
import type { Course } from '@domain/models/Course';

const courseRepo = new HttpCourseRepository();

export function useCourseProgress(course: Course | undefined, token: string | null) {
    const [fullCourse, setFullCourse] = useState<Course | null>(course || null);
    const { completedLessons, loading: loadingProgress, refreshProgress } = useLessonProgressViewModel(course?.id, token);

    useEffect(() => {
        if (!course) return;

        // Si el curso ya tiene módulos, lo usamos directamente
        if (course.modules && course.modules.length > 0) {
            setFullCourse(course);
            return;
        }

        // Si no tiene módulos, necesitamos obtener los detalles completos
        const fetchFullCourse = async () => {
            try {
                const getCourse = new GetCourseById(courseRepo);
                const data = await getCourse.execute(course.id);
                if (data) {
                    setFullCourse(data);
                }
            } catch (error) {
                console.error("Error fetching full course details for progress:", error);
            }
        };

        fetchFullCourse();
    }, [course]);

    const progress = useMemo(() => {
        if (!fullCourse || !fullCourse.modules || loadingProgress) return 0;

        let totalItems = 0;
        let completedItems = 0;

        fullCourse.modules.forEach(module => {
            // Count Lessons
            if (module.lessons) {
                totalItems += module.lessons.length;
                module.lessons.forEach(lesson => {
                    if (completedLessons.includes(lesson.id)) {
                        completedItems++;
                    }
                });
            }
            // Ignoring evaluations for simple progress to match common expectation of "seen content"
            // If evaluations should count, logic would be added here
        });

        if (totalItems === 0) return 0;
        return (completedItems / totalItems) * 100;

    }, [fullCourse, completedLessons, loadingProgress]);

    return { progress, loading: loadingProgress, refreshProgress };
}
