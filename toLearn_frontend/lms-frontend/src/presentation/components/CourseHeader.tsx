import { Link } from "react-router-dom";
import { Button } from '@presentation/components/ui/Button';
import { User, CheckCircle, Rocket, Settings } from 'lucide-react';
import { useAuth } from '@presentation/context/AuthContext';
import { useLanguage } from '@presentation/context/LanguageContext';
import { useState, useEffect } from "react";

interface CourseHeaderProps {
    course: {
        id?: string;
        title: string;
        description: string;
        author?: { firstName: string; lastName: string };
        authorId?: string;
        status?: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED';
        publishedAt?: string | Date;
    };
    isAuthenticated: boolean;
    isEnrolled: boolean;
    isCompleted?: boolean;
    loadingEnroll: boolean;
    onEnroll: () => void;
    courseId: string;
    progress?: number;
    onChangeStatus?: (action: 'submit' | 'approve' | 'reject') => Promise<void>;
}

export function CourseHeader({
    course,
    isAuthenticated,
    isEnrolled,
    isCompleted,
    loadingEnroll,
    onEnroll,
    courseId,
    progress,
    onChangeStatus
}: CourseHeaderProps) {
    const { role, userId } = useAuth();
    const { t } = useLanguage();
    const [processingAction, setProcessingAction] = useState(false);

    const handleAction = async (action: 'submit' | 'approve' | 'reject') => {
        if (!onChangeStatus) return;
        setProcessingAction(true);
        await onChangeStatus(action);
        setProcessingAction(false);
    };

    // Check if user can edit (is author or admin)
    const canEdit = role?.toLowerCase() === 'admin' || (course.authorId && course.authorId === userId);
    const isReviewer = role?.toLowerCase() === 'admin' || role?.toLowerCase() === 'reviewer';

    useEffect(() => {
        // Just to ensure progress updates if needed
    }, [progress]);

    const getStatusConfig = () => {
        switch (course.status) {
            case 'DRAFT': return { label: t.COURSE.STATUS_DRAFT, color: 'bg-gray-500', text: 'text-white' };
            case 'PENDING_REVIEW': return { label: t.COURSE.STATUS_PENDING, color: 'bg-yellow-500', text: 'text-black' };
            case 'PUBLISHED': return { label: t.COURSE.STATUS_PUBLISHED, color: 'bg-green-500', text: 'text-white' };
            case 'REJECTED': return { label: t.COURSE.STATUS_REJECTED, color: 'bg-red-500', text: 'text-white' };
            default: return { label: t.COURSE.STATUS_UNKNOWN, color: 'bg-gray-500', text: 'text-white' };
        }
    };

    // ... (rest of render logic, adding buttons now)

    return (
        <div className="bg-background-card/80 backdrop-blur-sm p-8 rounded-xl shadow-2xl border border-background-border mb-10 relative overflow-hidden">
            {isCompleted && (
                <div className="absolute top-0 right-0 bg-yellow-500 text-black font-bold px-10 py-2 rotate-45 transform translate-x-12 translate-y-4 shadow-lg z-10">
                    {t.COURSE.COMPLETED_BADGE}
                </div>
            )}

            {course.status !== 'PUBLISHED' && (
                <div className={`absolute top-4 right-4 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider ${getStatusConfig().color} ${getStatusConfig().text}`}>
                    {getStatusConfig().label}
                </div>
            )}

            <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                    <h1 className="text-4xl font-bold text-primary mb-2">{course.title}</h1>

                    {/* Action Buttons */}
                    <div className="flex gap-2 mt-2">
                        {/* Teacher Actions */}
                        {canEdit && (course.status === 'DRAFT' || course.status === 'REJECTED') && (
                            <Button
                                variant="primary"
                                onClick={() => handleAction('submit')}
                                isLoading={processingAction}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                {t.COURSE.SUBMIT_REVIEW}
                            </Button>
                        )}

                        {/* Reviewer Actions */}
                        {isReviewer && course.status === 'PENDING_REVIEW' && (
                            <>
                                <Button
                                    variant="primary"
                                    onClick={() => handleAction('approve')}
                                    isLoading={processingAction}
                                    className="bg-green-600 hover:bg-green-700"
                                >
                                    {t.REVIEWER.APPROVE}
                                </Button>
                                <Button
                                    variant="danger"
                                    onClick={() => handleAction('reject')}
                                    isLoading={processingAction}
                                >
                                    {t.REVIEWER.REJECT}
                                </Button>
                            </>
                        )}
                    </div>
                </div>

                {isAuthenticated && canEdit && (
                    <div className="flex gap-2 ml-4">
                        <Link to={`/courses/${courseId}/edit`}>
                            <Button variant="outline" icon={<Settings size={18} />}>
                                {t.COMMON.EDIT}
                            </Button>
                        </Link>
                    </div>
                )}
            </div>
            <p className="text-xl text-gray-300 mb-6">{course.description}</p>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                <div className="flex-1 w-full md:w-auto">
                    <div className="text-gray-400 flex items-center gap-2 mb-4">
                        <User size={18} />
                        <span>{t.COURSE.TEACHER_LABEL} <span className="text-white font-semibold">{course.author?.firstName} {course.author?.lastName}</span></span>
                    </div>

                    {course.publishedAt && course.status === 'PUBLISHED' && (
                        <div className="text-gray-400 text-sm mb-4">
                            {t.COURSE.PUBLISHED_ON.replace('{date}', new Date(course.publishedAt).toLocaleDateString())}
                        </div>
                    )}

                    {isEnrolled && progress !== undefined && (
                        <div className="w-full max-w-md bg-background-input rounded-full h-3 overflow-hidden border border-gray-700">
                            <div
                                className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-500 ease-out"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    )}
                    {isEnrolled && progress !== undefined && (
                        <div className="text-xs text-gray-400 mt-1 font-mono">
                            {t.COURSE.PERCENT_COMPLETED.replace('{percent}', Math.round(progress).toString())}
                        </div>
                    )}
                </div>

                {isAuthenticated ? (
                    isEnrolled ? (
                        <div className="flex flex-col items-end gap-2">
                            <div className="bg-green-600/20 border border-green-500 text-green-400 px-6 py-3 rounded-lg font-bold flex items-center gap-2 whitespace-nowrap">
                                <CheckCircle size={20} />
                                {t.COURSE.ALREADY_ENROLLED}
                            </div>
                        </div>
                    ) : (
                        !canEdit && (
                            <Button
                                onClick={onEnroll}
                                isLoading={loadingEnroll}
                                variant="primary"
                                icon={<Rocket size={18} />}
                            >
                                {loadingEnroll ? t.COURSE.PROCESSING : t.COURSE.ENROLL}
                            </Button>
                        )
                    )
                ) : (
                    <Link to="/login" className="text-primary hover:text-primary-light transition">
                        {t.COURSE.LOGIN_TO_ENROLL}
                    </Link>
                )}
            </div>
        </div>
    );
}