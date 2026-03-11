
import { useParams, Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useCourseDetailsViewModel } from '@presentation/hooks/useCourseDetailsViewModel';
import { useToken } from '@presentation/context/AuthContext';
import { ModuleSidebar } from '@presentation/components/ModuleSidebar';
import { LessonCard } from '@presentation/components/LessonCard';
import { useLanguage } from '@presentation/context/LanguageContext';
import { AppIcons } from '@presentation/assets/icons/AppIcons';
import { CourseDetailsSkeleton } from '@presentation/components/ui/CourseDetailsSkeleton';
import { useReviewAction } from "@presentation/hooks/mutations/useReviewAction";
import { CheckCircle, XCircle, AlertCircle } from "lucide-react";
import Modal from "@presentation/components/Modal";

export default function ReviewCoursePage() {
    const { t } = useLanguage();
    const { id } = useParams();
    const token = useToken();
    const navigate = useNavigate();

    const { course, loading: loadingCourse } = useCourseDetailsViewModel(id);
    const { mutate: reviewAction } = useReviewAction();

    const [selectedModuleIndex, setSelectedModuleIndex] = useState(0);
    const [selectedLessonIndex, setSelectedLessonIndex] = useState(0);
    const [viewMode, setViewMode] = useState<'lesson' | 'evaluation'>('lesson');

    // Modal states
    const [approveModalOpen, setApproveModalOpen] = useState(false);
    const [rejectModalOpen, setRejectModalOpen] = useState(false);

    const modules = course?.modules || [];
    const currentModule = modules[selectedModuleIndex];
    const lessons = currentModule?.lessons || [];
    const currentLesson = lessons[selectedLessonIndex];
    const currentEvaluation = currentModule?.evaluation;

    const handleModuleSelect = (index: number) => {
        setSelectedModuleIndex(index);
        setSelectedLessonIndex(0);
        setViewMode('lesson');
    };

    const handleLessonSelect = (index: number) => {
        setSelectedLessonIndex(index);
        setViewMode('lesson');
    };

    const handleViewEvaluation = () => {
        setViewMode('evaluation');
    };

    const handleApprove = () => {
        if (!id || !token) return;
        reviewAction({ id, action: 'approve', token }, {
            onSuccess: () => navigate('/reviewer')
        });
    };

    const handleReject = () => {
        if (!id || !token) return;
        reviewAction({ id, action: 'reject', token }, {
            onSuccess: () => navigate('/reviewer')
        });
    };

    if (loadingCourse) return <CourseDetailsSkeleton />;

    if (!course) return (
        <div className="text-white text-center mt-10 flex items-center justify-center gap-2">
            {AppIcons.SAD} {t.COURSE.NOT_FOUND}
        </div>
    );


    return (
        <div className="min-h-screen bg-background text-white p-6 pb-24">
            <Link to="/reviewer" className="text-primary hover:underline mb-4 flex items-center gap-2">
                {AppIcons.ARROW_LEFT} {t.REVIEWER.BACK_TO_DASHBOARD}
            </Link>

            {/* Review Header Bar */}
            <div className="bg-gray-900/80 border border-gray-700 p-6 rounded-2xl mb-8 flex justify-between items-start sticky top-4 z-40 backdrop-blur-md shadow-2xl">
                <div>
                    <h1 className="text-2xl font-bold text-white mb-2">{course.title}</h1>
                    <div className="flex items-center gap-4 text-sm text-gray-400">
                        <span>{t.REVIEWER.TABLE_AUTHOR}: {course.author?.firstName} {course.author?.lastName}</span>
                        <span className="px-2 py-0.5 rounded bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 text-xs">
                            {t.REVIEWER.REVIEW_MODE}
                        </span>
                    </div>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => setRejectModalOpen(true)}
                        className="px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 rounded-lg flex items-center gap-2 transition-colors font-semibold"
                    >
                        <XCircle size={18} />
                        {t.REVIEWER.REJECT}
                    </button>
                    <button
                        onClick={() => setApproveModalOpen(true)}
                        className="px-4 py-2 bg-green-500/10 hover:bg-green-500/20 text-green-500 border border-green-500/30 rounded-lg flex items-center gap-2 transition-colors font-semibold"
                    >
                        <CheckCircle size={18} />
                        {t.REVIEWER.APPROVE}
                    </button>
                </div>
            </div>

            <div className="flex gap-6">
                {/* Sidebar Navigation */}
                <ModuleSidebar
                    modules={modules}
                    selectedModuleIndex={selectedModuleIndex}
                    selectedLessonIndex={selectedLessonIndex}
                    onModuleSelect={handleModuleSelect}
                    onLessonSelect={handleLessonSelect}
                    viewMode={viewMode}
                    onViewEvaluation={handleViewEvaluation}
                    completedLessons={[]} // Reviewers don't track progress
                    canEdit={false} // Reviewers are read-only
                />

                <div className="flex-1">
                    {modules.length === 0 ? (
                        <div className="bg-background-card p-8 rounded-lg border border-background-border text-gray-400 text-center">
                            {t.MODULE.NO_MODULES}
                        </div>
                    ) : viewMode === 'lesson' && currentLesson ? (
                        // Lesson Content
                        <div className="opacity-90 hover:opacity-100 transition-opacity">
                            <LessonCard
                                lesson={currentLesson}
                                isCompleted={false}
                                onToggle={() => { }} // No-op
                                isLocked={false} // Always unlocked for reviewer
                            />
                        </div>
                    ) : viewMode === 'evaluation' && currentEvaluation ? (
                        <div className="bg-background-card p-6 rounded-2xl border border-background-border">
                            <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                                <AlertCircle className="text-purple-400" />
                                {t.EVALUATION.TITLE}: {currentEvaluation.title}
                            </h3>
                            <p className="text-gray-400 mb-4">{t.REVIEWER.EVALUATION_PREVIEW}</p>
                            {/* We could render questions here if needed via another component */}
                            <div className="p-4 bg-gray-800/50 rounded-lg text-sm text-gray-500 italic">
                                {t.REVIEWER.EVALUATION_RESTRICTED}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-background-card p-8 rounded-lg border border-background-border text-gray-400 text-center">
                            {t.COURSE.NO_LESSONS}
                        </div>
                    )}
                </div>
            </div>

            {/* Confirm Approve Modal */}
            <Modal
                isOpen={approveModalOpen}
                onClose={() => setApproveModalOpen(false)}
                onConfirm={handleApprove}
                title={t.REVIEWER.APPROVE_COURSE_TITLE}
                message={t.REVIEWER.APPROVE_MSG.replace("{course}", course.title)}
                confirmText={t.REVIEWER.APPROVE_BTN}
                type="primary"
            />

            {/* Confirm Reject Modal */}
            <Modal
                isOpen={rejectModalOpen}
                onClose={() => setRejectModalOpen(false)}
                onConfirm={handleReject}
                title={t.REVIEWER.REJECT_COURSE_TITLE}
                message={t.REVIEWER.REJECT_MSG.replace("{course}", course.title)}
                confirmText={t.REVIEWER.REJECT_BTN}
                type="danger"
            />
        </div>
    );
}
