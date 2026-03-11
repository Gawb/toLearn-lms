import { useState, useEffect } from "react";
import { GetLessonsByCourse } from '@application/use-cases/GetLessonByCourse';
import { HttpLessonRepository } from '@infrastructure/repositories/HttpLessonRepository';
import { HttpCourseRepository } from '@infrastructure/repositories/HttpCourseRepository';
import { GetCourseById } from '@application/use-cases/GetCourseById';
import type { Course } from '@domain/models/Course';
import type { Lesson } from '@domain/models/Lesson';

const courseRepo = new HttpCourseRepository();
const lessonRepo = new HttpLessonRepository();

export function useCourseDetailsViewModel(id: string | undefined) {
    const [course, setCourse] = useState<Course | null>(null);
    const [lessons, setLessons] = useState<Lesson[]>([]);
    const [loading, setLoading] = useState(true);


    const fetchData = async () => {
        if (!id) return;
        setLoading(true);
        try {
            const getCourse = new GetCourseById(courseRepo);
            const getLessons = new GetLessonsByCourse(lessonRepo);
            const [courseData, lessonsData] = await Promise.all([
                getCourse.execute(id),
                getLessons.execute(id)
            ]);
            setCourse(courseData);
            setLessons(lessonsData);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [id]);

    const changeStatus = async (action: 'submit' | 'approve' | 'reject', token: string) => {
        try {
            await courseRepo.changeStatus(id!, action, token);
            await fetchData(); // Refresh data
            return true;
        } catch (error) {
            console.error(error);
            return false;
        }
    };

    return { course, lessons, loading, refresh: fetchData, changeStatus };
}