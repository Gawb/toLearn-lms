
import { Link } from "react-router-dom";
import { useCourses, useDeleteCourse } from "@presentation/hooks/queries/useCourses";
import { Edit, Trash2, Plus, Eye, BookOpen, UserPlus } from "lucide-react";
import { useToken } from "@presentation/context/AuthContext";
import { useToast } from "@presentation/context/ToastContext";
import Modal from "@presentation/components/Modal";
import { useState, useMemo } from "react";
import { useCourseReviewers } from "@presentation/hooks/useCourseReviewers";
import { useUserManagementViewModel } from "@presentation/hooks/useUserManagementViewModel";
import { useLanguage } from '@presentation/context/LanguageContext';

export default function AdminCourseListPage() {
    const { t } = useLanguage();
    const token = useToken();
    const { data: courses, isLoading, error } = useCourses(token);
    const deleteCourseMutation = useDeleteCourse();
    const { success, error: errorToast } = useToast();

    // Manage delete modal state
    const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; courseId: string | null }>({
        isOpen: false,
        courseId: null,
    });

    // Assignment modal state
    const [assignModal, setAssignModal] = useState<{ isOpen: boolean; courseId: string | null }>({
        isOpen: false,
        courseId: null
    });
    const [selectedReviewer, setSelectedReviewer] = useState<string>("");

    const { assignReviewer } = useCourseReviewers();
    const { users } = useUserManagementViewModel();

    // Filter reviewers
    const reviewers = useMemo(() => users.filter(u => u.role?.toLowerCase() === 'reviewer'), [users]);

    const handleDeleteClick = (id: string) => {
        setDeleteModal({ isOpen: true, courseId: id });
    };

    const confirmDelete = async () => {
        if (!deleteModal.courseId || !token) return;

        try {
            await deleteCourseMutation.mutateAsync({ id: deleteModal.courseId, token });
            success(t.ADMIN.DELETE_SUCCESS);
        } catch (err) { // eslint-disable-line @typescript-eslint/no-unused-vars
            errorToast(t.ADMIN.DELETE_ERROR);
        } finally {
            setDeleteModal({ isOpen: false, courseId: null });
        }
    };

    const handleAssignClick = (courseId: string) => {
        setAssignModal({ isOpen: true, courseId });
        setSelectedReviewer("");
    };

    const confirmAssignment = async () => {
        if (!assignModal.courseId || !selectedReviewer || !token) return;

        try {
            await assignReviewer({ courseId: assignModal.courseId, userId: selectedReviewer, token });
            success(t.ADMIN.ASSIGN_SUCCESS);
            setAssignModal({ isOpen: false, courseId: null });
        } catch {
            errorToast(t.ADMIN.ASSIGN_ERROR);
        }
    };

    const getStatusBadge = (status: string | undefined) => {
        const normalizedStatus = status?.toUpperCase();
        switch (normalizedStatus) {
            case 'PUBLISHED':
                return <span className="whitespace-nowrap px-2 py-1 rounded-full text-xs font-bold bg-green-500/10 text-green-400 border border-green-500/30">{t.ADMIN.STATUS_PUBLISHED}</span>;
            case 'PENDING_REVIEW':
                return <span className="whitespace-nowrap px-2 py-1 rounded-full text-xs font-bold bg-yellow-500/10 text-yellow-400 border border-yellow-500/30">{t.ADMIN.STATUS_PENDING}</span>;
            case 'DRAFT':
                return <span className="whitespace-nowrap px-2 py-1 rounded-full text-xs font-bold bg-gray-500/10 text-gray-400 border border-gray-500/30">{t.ADMIN.STATUS_DRAFT}</span>;
            case 'REJECTED':
                return <span className="whitespace-nowrap px-2 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/30">{t.ADMIN.STATUS_REJECTED}</span>;
            default:
                return <span className="whitespace-nowrap px-2 py-1 rounded-full text-xs font-bold bg-gray-500/10 text-gray-400 border border-gray-500/30">{normalizedStatus || t.COMMON.UNKNOWN.toUpperCase()}</span>;
        }
    };

    if (isLoading) return <div className="text-center p-10 text-gray-400 animate-pulse">{t.DASHBOARD.LOADING_COURSES}</div>;
    if (error) return <div className="text-center p-10 text-red-500">{t.COMMON.ERROR}</div>;

    return (
        <div className="container mx-auto p-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <BookOpen className="text-primary" /> {t.ADMIN.TITLE}
                    </h1>
                    <p className="text-gray-400 mt-1">{t.ADMIN.DESC}</p>
                </div>
                <Link
                    to="/create"
                    className="bg-primary hover:bg-primary-hover text-white px-6 py-3 rounded-xl shadow-lg shadow-primary/20 transition-all font-semibold flex items-center gap-2 hover:scale-105"
                >
                    <Plus size={18} />
                    {t.COURSE.NEW_COURSE_TITLE}
                </Link>
            </div>

            <div className="bg-background-card/80 backdrop-blur-sm rounded-2xl shadow-xl border border-background-border overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-900/50 text-gray-400 uppercase text-xs font-semibold tracking-wider">
                        <tr>
                            <th className="px-3 py-4 border-b border-gray-800 whitespace-nowrap">{t.REVIEWER.TABLE_COURSE}</th>
                            <th className="px-3 py-4 border-b border-gray-800 whitespace-nowrap">{t.COMMON.ROLES.TEACHER}</th>
                            <th className="px-3 py-4 border-b border-gray-800 whitespace-nowrap">{t.REVIEWER.TABLE_STATUS}</th>
                            <th className="px-3 py-4 border-b border-gray-800 text-center whitespace-nowrap">{t.ADMIN.TABLE_TOTAL}</th>
                            <th className="px-3 py-4 border-b border-gray-800 text-center whitespace-nowrap">{t.ADMIN.TABLE_ACTIVE}</th>
                            <th className="px-3 py-4 border-b border-gray-800 text-center whitespace-nowrap">{t.ADMIN.TABLE_COMPLETED}</th>
                            <th className="px-3 py-4 border-b border-gray-800 text-right whitespace-nowrap">{t.COMMON.ACTIONS}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                        {courses?.map((course) => (
                            <tr key={course.id} className="hover:bg-white/5 transition-colors group">
                                <td className="px-3 py-4 w-1/4">
                                    <div className="flex flex-col">
                                        <div className="font-bold text-sm text-white mb-1 line-clamp-2">{course.title}</div>
                                        <div className="text-xs text-gray-500 line-clamp-2">{course.description}</div>
                                    </div>
                                </td>
                                <td className="px-3 py-4">
                                    <div className="flex items-center gap-2 text-gray-300">
                                        <div className="w-6 h-6 rounded-full bg-gray-700 flex items-center justify-center text-xs font-bold text-white shrink-0">
                                            {course.author?.firstName ? course.author.firstName.charAt(0).toUpperCase() : "T"}
                                        </div>
                                        <span className="text-sm truncate max-w-[120px]">{course.author ? `${course.author.firstName} ${course.author.lastName}` : t.COMMON.UNKNOWN}</span>
                                    </div>
                                </td>
                                <td className="px-3 py-4">
                                    {getStatusBadge(course.status as string)}
                                </td>
                                <td className="px-3 py-4 text-center">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-800 text-gray-300">
                                        {course.enrollmentStats?.total || 0}
                                    </span>
                                </td>
                                <td className="px-3 py-4 text-center">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-900/30 text-blue-400">
                                        {course.enrollmentStats?.active || 0}
                                    </span>
                                </td>
                                <td className="px-3 py-4 text-center">
                                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-900/30 text-green-400">
                                        {course.enrollmentStats?.completed || 0}
                                    </span>
                                </td>
                                <td className="px-3 py-4 text-right whitespace-nowrap">
                                    <div className="flex justify-end gap-2">
                                        <Link
                                            to={`/courses/${course.id}`}
                                            className="p-2 text-gray-400 hover:text-white hover:bg-gray-700 rounded transition placeholder:duration-200"
                                            title={t.COURSE.VIEW_COURSE}
                                            aria-label={t.COURSE.VIEW_COURSE}
                                        >
                                            <Eye size={18} />
                                        </Link>
                                        <Link
                                            to={`/courses/${course.id}/edit`}
                                            className="p-2 text-blue-400 hover:text-white hover:bg-blue-500 rounded transition duration-200"
                                            title={t.COURSE.EDIT_COURSE_TITLE}
                                            aria-label={t.COURSE.EDIT_COURSE_TITLE}
                                        >
                                            <Edit size={18} />
                                        </Link>
                                        {course.status === 'PENDING_REVIEW' && (
                                            <button
                                                onClick={() => handleAssignClick(course.id)}
                                                className="p-2 text-yellow-400 hover:text-white hover:bg-yellow-500 rounded transition duration-200"
                                                title={t.ADMIN.ASSIGN_REVIEWER_TITLE}
                                                aria-label={t.ADMIN.ASSIGN_REVIEWER_TITLE}
                                            >
                                                <UserPlus size={18} />
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleDeleteClick(course.id)}
                                            className="p-2 text-red-400 hover:text-white hover:bg-red-500 rounded transition duration-200"
                                            title={t.ADMIN.DELETE}
                                            aria-label={t.ADMIN.DELETE}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {courses?.length === 0 && (
                            <tr>
                                <td colSpan={7} className="px-6 py-16 text-center text-gray-500 flex flex-col items-center justify-center">
                                    <BookOpen size={48} className="text-gray-700 mb-4" />
                                    <p className="text-lg">{t.ADMIN.NO_COURSES}</p>
                                    <p className="text-sm opacity-50">{t.ADMIN.START_CREATING}</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            <Modal
                isOpen={deleteModal.isOpen}
                onClose={() => setDeleteModal({ isOpen: false, courseId: null })}
                onConfirm={confirmDelete}
                title={t.COURSE.DELETE_CONFIRM_TITLE}
                message={t.COURSE.DELETE_CONFIRM_MSG}
                confirmText={t.COMMON.DELETE}
                type="danger"
            />

            <Modal
                isOpen={assignModal.isOpen}
                onClose={() => setAssignModal({ isOpen: false, courseId: null })}
                onConfirm={confirmAssignment}
                title={t.ADMIN.ASSIGN_REVIEWER_TITLE}
                confirmText={t.COMMON.ASSIGN}
            >
                <div>
                    <p className="mb-4 text-gray-400 text-sm">{t.ADMIN.SELECT_REVIEWER}</p>
                    <div className="bg-gray-900/50 p-4 rounded-xl border border-gray-700">
                        <label className="block text-sm font-medium text-gray-400 mb-3">{t.ADMIN.REVIEWER_LABEL}</label>
                        <select
                            value={selectedReviewer}
                            onChange={(e) => setSelectedReviewer(e.target.value)}
                            className="w-full bg-gray-800 border border-gray-700 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary"
                        >
                            <option value="">{t.ADMIN.SELECT_PLACEHOLDER}</option>
                            {reviewers.map(reviewer => (
                                <option key={reviewer.id} value={reviewer.id}>
                                    {reviewer.firstName} {reviewer.lastName} ({reviewer.email})
                                </option>
                            ))}
                        </select>
                        {reviewers.length === 0 && (
                            <p className="text-yellow-500 text-xs mt-2">{t.ADMIN.NO_REVIEWERS}</p>
                        )}
                    </div>
                </div>
            </Modal>
        </div>
    );
}
