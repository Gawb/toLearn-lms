import { useState, useEffect, useCallback } from "react";
import { HttpCourseRepository } from '@infrastructure/repositories/HttpCourseRepository';
import { GetCourses } from '@application/use-cases/GetCourses';
import { CreateCourse } from '@application/use-cases/CreateCourse';
import type { Course } from '@domain/models/Course';

import { useAuth } from '@presentation/context/AuthContext';
import { useLanguage } from "@presentation/context/LanguageContext";

// Instanciamos el repositorio UNA sola vez (Singleton simple)
const repository = new HttpCourseRepository();

export function useCourseViewModel() {
    const { token } = useAuth();
    const { t } = useLanguage();
    const [courses, setCourses] = useState<Course[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Caso de Uso 1: Cargar Cursos
    const loadCourses = useCallback(async () => {
        setLoading(true);
        try {
            const getCoursesUseCase = new GetCourses(repository);
            // Pass token if satisfied
            const data = await getCoursesUseCase.execute(token || undefined);
            setCourses(data);
            setError(null);
        } catch (err) {
            setError(t.COMMON.ERROR_LOAD_COURSES);
            console.error(err);
        } finally {
            setLoading(false);
        }
    }, [token, t]);

    // Caso de Uso 2: Crear Curso
    const createNewCourse = async (title: string, description: string, token: string) => {
        try {
            const createCourseUseCase = new CreateCourse(repository);
            await createCourseUseCase.execute({ title, description }, token);
            // Recargar la lista después de crear
            await loadCourses();
            return true;
        } catch (err) {
            console.error(err);
            return false;
        }
    };

    // Cargar cursos automáticamente al montar el hook
    useEffect(() => {
        loadCourses();
    }, [loadCourses, token]);

    return {
        courses,
        loading,
        error,
        reload: loadCourses, // Por si quieres un botón de "Refrescar"
        createCourse: createNewCourse
    };
}