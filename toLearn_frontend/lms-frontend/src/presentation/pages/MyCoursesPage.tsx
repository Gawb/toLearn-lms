import { Link } from "react-router-dom";
import { useAuth, useToken } from '@presentation/context/AuthContext';
import { useMyCoursesViewModel } from '@presentation/hooks/useMyCoursesViewModel';
import { useCourseGrade } from '@presentation/hooks/useCourseGrade';
import { useCourseProgress } from '@presentation/hooks/useCourseProgress';
import { useLanguage } from '@presentation/context/LanguageContext';
import { AppIcons } from '@presentation/assets/icons/AppIcons';
import type { Course } from '@domain/models/Course';
import { CourseCardSkeleton } from '@presentation/components/ui/CourseCardSkeleton';

function CourseCard({ course }: { course: Course }) {
    const { t } = useLanguage();
    const token = useToken();
    const { gradeData, loading: loadingGrade } = useCourseGrade(course.id, token);
    const { progress, loading: loadingProgress } = useCourseProgress(course, token);

    const getGradeColor = (grade: number) => {
        if (grade >= 90) return "text-green-400";
        if (grade >= 70) return "text-blue-400";
        if (grade >= 50) return "text-yellow-400";
        return "text-red-400";
    };

    const hasGrade = gradeData && gradeData.details.length > 0;
    const currentGrade = gradeData?.currentGrade || 0;

    return (
        <Link to={`/courses/${course.id}`} className="block group h-full">
            <div className="bg-background-card p-6 rounded-lg border border-background-border hover:border-primary hover:-translate-y-1 hover:shadow-xl transition-all duration-300 h-full flex flex-col relative">

                {/* Floating Grade Badge */}
                {hasGrade && !loadingGrade && (
                    <div className={`absolute top-4 right-4 text-xs font-bold px-2 py-1 rounded bg-gray-800 border ${getGradeColor(currentGrade).replace('text-', 'border-')}`}>
                        <span className={getGradeColor(currentGrade)}>
                            {Math.round(currentGrade)}%
                        </span>
                    </div>
                )}

                <h2 className="text-2xl font-bold mb-2 group-hover:text-primary transition-colors flex items-center gap-2 pr-12">
                    {AppIcons.BOOK}
                    {course.title}
                </h2>
                <p className="text-gray-400 mb-4 line-clamp-2 flex-grow">{course.description}</p>

                <div className="flex items-center justify-between text-sm mt-auto">
                    <div className="text-gray-500 flex items-center gap-2">
                        {AppIcons.USER}
                        {course.author ? `${course.author.firstName} ${course.author.lastName}` : t.DASHBOARD.ANONYMOUS}
                    </div>
                </div>

                {/* Progress Bar Only */}
                {!loadingProgress && progress > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-700">
                        <div className="flex justify-between items-center mb-1">
                            <span className="text-xs text-gray-500 uppercase font-semibold">
                                {t.COURSE.PROGRESS}
                            </span>
                            <span className="text-xs font-bold text-blue-400">
                                {Math.round(progress)}%
                            </span>
                        </div>
                        <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                            <div
                                className="h-full bg-blue-500 transition-all duration-500"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>
                )}
            </div>
        </Link>
    );
}

export default function MyCoursesPage() {
    const { t } = useLanguage();
    const token = useToken();
    const { isAuthenticated } = useAuth();
    const { enrolledCourses, loading } = useMyCoursesViewModel(token);

    if (!isAuthenticated) {
        return (
            <div className="bg-background min-h-screen text-white flex items-center justify-center">
                <div className="text-center">
                    <div className="text-6xl mb-4">{AppIcons.LOCK}</div>
                    <p className="text-xl">{t.DASHBOARD.MUST_LOGIN_VIEW}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-background min-h-screen text-white p-10">
            <div className="max-w-7xl mx-auto">
                <h1 className="text-4xl font-bold text-primary mb-10 flex items-center gap-3">
                    {AppIcons.GRADUATION}
                    {t.DASHBOARD.MY_COURSES_TITLE}
                </h1>

                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <CourseCardSkeleton key={i} />
                        ))}
                    </div>
                ) : enrolledCourses.length === 0 ? (
                    <div className="text-center text-gray-400 mt-20 bg-background-card p-12 rounded-lg border border-background-border">
                        <div className="text-6xl mb-4">{AppIcons.SAD}</div>
                        <p className="text-xl mb-6">{t.DASHBOARD.NO_ENROLLMENTS}</p>
                        <Link
                            to="/"
                            className="inline-flex items-center gap-2 bg-primary hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
                        >
                            {AppIcons.ROCKET}
                            {t.DASHBOARD.EXPLORE_COURSES}
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {enrolledCourses.map((item) => (
                            <CourseCard
                                key={item.course.id}
                                course={item.course}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}