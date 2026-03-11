import { useState, useEffect } from "react";
import { HttpEnrollmentRepository } from '@infrastructure/repositories/HttpEnrollmentRepository';
import { EnrollStudent } from '@application/use-cases/EnrollStudent';
import { CheckEnrollmentStatus } from '@application/use-cases/CheckEnrollmentStatus';
import { useToast } from '@presentation/context/ToastContext';
import { useLanguage } from "@presentation/context/LanguageContext";

const repository = new HttpEnrollmentRepository();

export function useEnrollmentViewModel(courseId: string | undefined, token: string | null) {
    const [isEnrolled, setIsEnrolled] = useState(false);
    const [enrollmentStatus, setEnrollmentStatus] = useState<'ACTIVE' | 'COMPLETED' | null>(null);
    const [loading, setLoading] = useState(false);
    const toast = useToast();
    const { t } = useLanguage();

    const checkStatus = async () => {
        if (!courseId || !token) return;
        try {
            const useCase = new CheckEnrollmentStatus(repository);
            const result = await useCase.execute(courseId, token);
            setIsEnrolled(!!result);
            if (typeof result === 'object' && result !== null) {
                setEnrollmentStatus(result.status);
            }
        } catch (error) {
            console.error("Error checking enrollment:", error);
        }
    };

    useEffect(() => {
        checkStatus();
    }, [courseId, token]);

    const enroll = async () => {
        if (!courseId || !token) return;

        setLoading(true);
        try {
            const useCase = new EnrollStudent(repository);
            const success = await useCase.execute(courseId, token);
            if (success) {
                setIsEnrolled(true);
                toast.success(t.COMMON.SUCCESS_ENROLL);
            }
        } catch (error) {
            toast.error(t.COMMON.ERROR_ENROLL);
        } finally {
            setLoading(false);
        }
    };

    return { isEnrolled, enrollmentStatus, enroll, loading, checkStatus };
}