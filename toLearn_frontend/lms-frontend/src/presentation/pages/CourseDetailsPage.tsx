
import { useParams, Link } from "react-router-dom";
import { useState, useMemo } from "react";
import { useCourseDetailsViewModel } from '@presentation/hooks/useCourseDetailsViewModel';
import { useAuth, useToken } from '@presentation/context/AuthContext';
import { useEnrollmentViewModel } from '@presentation/hooks/useEnrollmentViewModel';
import { useLessonProgressViewModel } from '@presentation/hooks/useLessonProgressViewModel';
import { useCourseGrade } from '@presentation/hooks/useCourseGrade';
import { CourseHeader } from '@presentation/components/CourseHeader';
import { ModuleSidebar } from '@presentation/components/ModuleSidebar';
import { LessonCard } from '@presentation/components/LessonCard';
import { EvaluationCard } from '@presentation/components/EvaluationCard';
import { GradeSummary } from '@presentation/components/GradeSummary';
import { useLanguage } from '@presentation/context/LanguageContext';
import { AppIcons } from '@presentation/assets/icons/AppIcons';
import { CourseDetailsSkeleton } from '@presentation/components/ui/CourseDetailsSkeleton';
import { ManageEvaluationModal } from '@presentation/components/ManageEvaluationModal';

export default function CourseDetailsPage() {
    const { t } = useLanguage();
    const { id } = useParams();
    const { isAuthenticated, role, userId, refreshProfile } = useAuth();
    const token = useToken();

    const { course, loading: loadingCourse, changeStatus } = useCourseDetailsViewModel(id);
    const { isEnrolled, enroll, loading: loadingEnroll, enrollmentStatus, checkStatus } = useEnrollmentViewModel(id, token);
    const { completedLessons, toggleLesson, refreshProgress } = useLessonProgressViewModel(id, token);
    // Explicitly using useCourseGrade here to control refresh and access data for progress calculation
    const { gradeData, loading: loadingGrade, reloadGrade } = useCourseGrade(id, token);

    const [selectedModuleIndex, setSelectedModuleIndex] = useState(0);
    const [selectedLessonIndex, setSelectedLessonIndex] = useState(0);
    const [viewMode, setViewMode] = useState<'lesson' | 'evaluation'>('lesson');

    // -- Edit Evaluation State --
    const [isEvaluationModalOpen, setIsEvaluationModalOpen] = useState(false);
    const [editingEvaluationData, setEditingEvaluationData] = useState<{ moduleId: string, evaluationId?: string } | null>(null);


    // Check if user can edit (is author or admin)
    // Check if user can edit (is author, admin, or editor)
    const canEdit = role?.toLowerCase() === 'admin' ||
        (course && course.authorId && course.authorId === userId) ||
        (course && course.editors && course.editors.some(e => e.userId === userId));

    // -- Progress Calculation Logic --
    const courseProgress = useMemo(() => {
        if (!course || !course.modules) return 0;

        let totalItems = 0;
        let completedItems = 0;

        course.modules.forEach(module => {
            // Count Lessons
            if (module.lessons) {
                totalItems += module.lessons.length;
                module.lessons.forEach(lesson => {
                    if (completedLessons.includes(lesson.id)) {
                        completedItems++;
                    }
                });
            }

            // Count Evaluations
            if (module.evaluation) {
                totalItems++;
                // Check if this specific evaluation is completed in gradeData details
                const detail = gradeData?.details?.find(d => d.moduleId === module.id);
                if (detail && detail.completed) {
                    completedItems++;
                }
            }
        });

        if (totalItems === 0) return 0;
        return (completedItems / totalItems) * 100;

    }, [course, completedLessons, gradeData]);

    if (loadingCourse) return <CourseDetailsSkeleton />;

    if (!course) return (
        <div className="text-white text-center mt-10 flex items-center justify-center gap-2">
            {AppIcons.SAD} {t.COURSE.NOT_FOUND}
        </div>
    );

    const modules = course.modules || [];
    const currentModule = modules[selectedModuleIndex];
    const lessons = currentModule?.lessons || [];
    const currentLesson = lessons[selectedLessonIndex];
    const currentEvaluation = currentModule?.evaluation;

    // Check if all lessons in the current module are completed
    const areAllLessonsCompleted = lessons.every(lesson => completedLessons.includes(lesson.id));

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

    const handleNextLesson = () => {
        if (selectedLessonIndex < lessons.length - 1) {
            setSelectedLessonIndex(prev => prev + 1);
        } else if (currentEvaluation) {
            setViewMode('evaluation');
        } else if (selectedModuleIndex < modules.length - 1) {
            setSelectedModuleIndex(prev => prev + 1);
            setSelectedLessonIndex(0);
            setViewMode('lesson');
        }
    };

    const handlePreviousLesson = () => {
        if (viewMode === 'evaluation') {
            setViewMode('lesson');
            setSelectedLessonIndex(lessons.length - 1);
        } else if (selectedLessonIndex > 0) {
            setSelectedLessonIndex(prev => prev - 1);
        } else if (selectedModuleIndex > 0) {
            setSelectedModuleIndex(prev => prev - 1);
            const prevModule = modules[selectedModuleIndex - 1];
            setSelectedLessonIndex((prevModule?.lessons?.length || 1) - 1);
        }
    };

    const handleToggleLesson = async (lessonId: string) => {
        await toggleLesson(lessonId);
        if (checkStatus) await checkStatus();
        if (refreshProfile) refreshProfile();
    };

    const handleEditEvaluation = (moduleId: string, evaluationId?: string) => {
        setEditingEvaluationData({ moduleId, evaluationId });
        setIsEvaluationModalOpen(true);
    };

    return (
        <div className="min-h-screen bg-background text-white p-6">
            {editingEvaluationData && (
                <ManageEvaluationModal
                    isOpen={isEvaluationModalOpen}
                    onClose={() => setIsEvaluationModalOpen(false)}
                    moduleId={editingEvaluationData.moduleId}
                    existingEvaluationId={editingEvaluationData.evaluationId}
                    onSuccess={() => {
                        window.location.reload(); // Simple reload to fetch fresh data
                    }}
                />
            )}
            <Link to="/" className="text-primary hover:underline mb-4 flex items-center gap-2">
                {AppIcons.ARROW_LEFT} {t.COURSE.BACK_TO_COURSES}
            </Link>

            <CourseHeader
                course={course}
                isAuthenticated={isAuthenticated}
                isEnrolled={isEnrolled}
                isCompleted={enrollmentStatus === 'COMPLETED'}
                loadingEnroll={loadingEnroll}
                onEnroll={enroll}
                courseId={id!}
                progress={courseProgress}
                onChangeStatus={async (action) => { await changeStatus(action, token!); }}
            />

            {isAuthenticated && isEnrolled && (
                <GradeSummary gradeData={gradeData} loading={loadingGrade} />
            )}

            <div className="flex gap-6 mt-8">
                <ModuleSidebar
                    modules={modules}
                    selectedModuleIndex={selectedModuleIndex}
                    selectedLessonIndex={selectedLessonIndex}
                    onModuleSelect={handleModuleSelect}
                    onLessonSelect={handleLessonSelect}
                    viewMode={viewMode}
                    onViewEvaluation={handleViewEvaluation}
                    completedLessons={completedLessons}
                    canEdit={!!canEdit}
                    onEditEvaluation={handleEditEvaluation}
                />

                <div className="flex-1">
                    {modules.length === 0 ? (
                        <div className="bg-background-card p-8 rounded-lg border border-background-border text-gray-400 text-center">
                            {t.MODULE.NO_MODULES}
                        </div>
                    ) : viewMode === 'lesson' && currentLesson ? (
                        <>
                            <LessonCard
                                lesson={currentLesson}
                                isCompleted={completedLessons.includes(currentLesson.id)}
                                onToggle={() => handleToggleLesson(currentLesson.id)}
                                isLocked={!isEnrolled && role?.toLowerCase() !== 'admin' && userId !== course.authorId}
                            />

                            <div className="mt-8 flex justify-between items-center pt-8 border-t border-gray-800">
                                <button
                                    onClick={handlePreviousLesson}
                                    disabled={selectedModuleIndex === 0 && selectedLessonIndex === 0}
                                    className={`px-5 py-2.5 rounded-lg font-medium transition flex items-center gap-2 text-sm ${selectedModuleIndex === 0 && selectedLessonIndex === 0
                                        ? 'text-gray-600 cursor-not-allowed'
                                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                                        }`}
                                >
                                    {AppIcons.ARROW_LEFT} {t.LESSON.PREVIOUS}
                                </button>

                                <button
                                    onClick={handleNextLesson}
                                    className="group relative bg-primary hover:bg-primary-dark text-white pl-6 pr-4 py-3 rounded-lg font-semibold transition-all shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5 flex items-center gap-3 overflow-hidden"
                                >
                                    <div className="flex flex-col items-start mr-1">
                                        <span className="text-xs font-normal opacity-80 uppercase tracking-wider">{t.LESSON.NEXT}</span>
                                        <span className="text-sm truncate max-w-[150px] md:max-w-[200px]">
                                            {selectedLessonIndex < lessons.length - 1
                                                ? lessons[selectedLessonIndex + 1].title
                                                : currentEvaluation
                                                    ? t.EVALUATION.TITLE
                                                    : selectedModuleIndex < modules.length - 1 && modules[selectedModuleIndex + 1].lessons?.length
                                                        ? modules[selectedModuleIndex + 1].lessons![0].title
                                                        : t.LESSON.NEXT
                                            }
                                        </span>
                                    </div>
                                    <div className="bg-white/20 p-1.5 rounded-md group-hover:translate-x-1 transition-transform">
                                        {AppIcons.ARROW_RIGHT}
                                    </div>
                                </button>
                            </div>
                        </>
                    ) : viewMode === 'evaluation' && currentEvaluation ? (
                        <EvaluationCard
                            evaluationId={currentEvaluation.id}
                            token={token}
                            isEnrolled={isEnrolled}
                            areLessonsCompleted={areAllLessonsCompleted}
                            onCompleted={() => {
                                setViewMode('lesson');
                                reloadGrade(); // Force immediate reload of grades
                                refreshProgress(); // Force reload of progress (just in case)
                                if (checkStatus) checkStatus();
                                if (refreshProfile) refreshProfile();
                            }}
                            isAdminOrAuthor={!!canEdit}
                        />
                    ) : (
                        <div className="bg-background-card p-8 rounded-lg border border-background-border text-gray-400 text-center">
                            {t.COURSE.NO_LESSONS}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}