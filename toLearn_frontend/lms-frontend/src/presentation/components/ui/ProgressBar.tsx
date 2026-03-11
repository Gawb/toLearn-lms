import { useState, useEffect } from 'react';
import { useLanguage } from '@presentation/context/LanguageContext';
import { env } from '@config/env';

interface ProgressBarProps {
    courseId: string;
    userId: string;
}

export function ProgressBar({ courseId, userId }: ProgressBarProps) {
    const { t } = useLanguage();
    const [progress, setProgress] = useState({ completed: 0, total: 0, percentage: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchProgress = async () => {
            const token = localStorage.getItem('access_token');
            if (!token) return;

            try {
                const response = await fetch(
                    `${env.API_URL}/courses/${courseId}/progress/${userId}`,
                    {
                        headers: { Authorization: `Bearer ${token}` }
                    }
                );

                if (response.ok) {
                    const data = await response.json();
                    setProgress({
                        completed: data.completedLessons || 0,
                        total: data.totalLessons || 0,
                        percentage: data.percentage || 0
                    });
                }
            } catch (error) {
                console.error('Error fetching progress:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProgress();
    }, [courseId, userId]);

    if (loading) {
        return (
            <div className="animate-pulse">
                <div className="h-3 bg-gray-700 rounded-full"></div>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-300">{t.COURSE.YOUR_PROGRESS}</span>
                <span className="text-sm font-bold text-primary">
                    {progress.completed}/{progress.total} lecciones ({progress.percentage}%)
                </span>
            </div>
            <div className="w-full bg-gray-700/50 h-3 rounded-full overflow-hidden">
                <div
                    className="h-full bg-gradient-to-r from-primary to-primary-light rounded-full transition-all duration-500 ease-out"
                    style={{ width: `${progress.percentage}%` }}
                />
            </div>
        </div>
    );
}
