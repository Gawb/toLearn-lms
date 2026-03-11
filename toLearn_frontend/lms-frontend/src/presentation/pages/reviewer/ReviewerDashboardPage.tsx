
import { Link } from "react-router-dom";
import { useCourses } from "@presentation/hooks/queries/useCourses";
import { Eye, BookOpen, Clock, CheckCircle, XCircle } from "lucide-react";
import { useToken } from "@presentation/context/AuthContext";
import { useLanguage } from '@presentation/context/LanguageContext';

export default function ReviewerDashboardPage() {
    const { t } = useLanguage();
    const token = useToken();
    const { data: courses, isLoading, error } = useCourses(token);

    const getStatusBadge = (status: string | undefined) => {
        const normalizedStatus = status?.toUpperCase();
        switch (normalizedStatus) {
            case 'PUBLISHED':
                return <span className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-green-500/10 text-green-400 border border-green-500/30"><CheckCircle size={12} /> PUBLICADO</span>;
            case 'PENDING_REVIEW':
                return <span className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-yellow-500/10 text-yellow-400 border border-yellow-500/30"><Clock size={12} /> EN REVISIÓN</span>;
            case 'REJECTED':
                return <span className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold bg-red-500/10 text-red-400 border border-red-500/30"><XCircle size={12} /> RECHAZADO</span>;
            default:
                return <span className="px-2 py-1 rounded-full text-xs font-bold bg-gray-500/10 text-gray-400 border border-gray-500/30">{normalizedStatus || 'UNKNOWN'}</span>;
        }
    };

    if (isLoading) return <div className="text-center p-10 text-gray-400 animate-pulse">{t.REVIEWER.LOADING}</div>;
    if (error) return <div className="text-center p-10 text-red-500">{t.REVIEWER.ERROR_LOAD}</div>;

    return (
        <div className="container mx-auto p-6">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <BookOpen className="text-primary" /> {t.REVIEWER.DASHBOARD_TITLE}
                    </h1>
                    <p className="text-gray-400 mt-1">{t.REVIEWER.DASHBOARD_DESC}</p>
                </div>
            </div>

            <div className="bg-background-card/80 backdrop-blur-sm rounded-2xl shadow-xl border border-background-border overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-gray-900/50 text-gray-400 uppercase text-xs font-semibold tracking-wider">
                        <tr>
                            <th className="px-6 py-5 border-b border-gray-800">{t.REVIEWER.TABLE_COURSE}</th>
                            <th className="px-6 py-5 border-b border-gray-800">{t.REVIEWER.TABLE_AUTHOR}</th>
                            <th className="px-6 py-5 border-b border-gray-800">{t.REVIEWER.TABLE_STATUS}</th>
                            <th className="px-6 py-5 border-b border-gray-800 text-right">{t.COMMON.ACTIONS}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                        {courses?.map((course) => (
                            <tr key={course.id} className="hover:bg-white/5 transition-colors group">
                                <td className="px-6 py-5">
                                    <div className="flex flex-col">
                                        <div className="font-bold text-base text-white mb-1">{course.title}</div>
                                        <div className="text-xs text-gray-500 truncate max-w-md">{course.description}</div>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    <div className="flex items-center gap-2 text-gray-300">
                                        <div className="w-6 h-6 rounded-full bg-gray-700 flex items-center justify-center text-xs font-bold text-white">
                                            {course.author?.firstName ? course.author.firstName.charAt(0).toUpperCase() : "A"}
                                        </div>
                                        <span className="text-sm">{course.author ? `${course.author.firstName} ${course.author.lastName}` : t.DASHBOARD.ANONYMOUS}</span>
                                    </div>
                                </td>
                                <td className="px-6 py-5">
                                    {getStatusBadge(course.status as string)}
                                </td>
                                <td className="px-6 py-5 text-right">
                                    <Link
                                        to={`/reviewer/courses/${course.id}`} // New route for review
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-primary/10 hover:bg-primary/20 text-primary hover:text-primary-hover rounded-lg transition-colors font-medium text-sm"
                                    >
                                        <Eye size={16} />
                                        {t.REVIEWER.REVIEW_BTN}
                                    </Link>
                                </td>
                            </tr>
                        ))}
                        {courses?.length === 0 && (
                            <tr>
                                <td colSpan={4} className="px-6 py-16 text-center text-gray-500 flex flex-col items-center justify-center">
                                    <CheckCircle size={48} className="text-gray-700 mb-4" />
                                    <p className="text-lg">{t.REVIEWER.EMPTY_TITLE}</p>
                                    <p className="text-sm opacity-50">{t.REVIEWER.EMPTY_MSG}</p>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
