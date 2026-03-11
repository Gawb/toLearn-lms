import { useState, useEffect } from "react";
import { useToken } from "@presentation/context/AuthContext";
import { ChevronLeft, GraduationCap, Search, Star, BookOpen, AlertCircle, CheckCircle, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from '@presentation/context/LanguageContext';

interface CourseProgress {
    id: string;
    title: string;
}

interface Enrollment {
    status: 'ACTIVE' | 'COMPLETED';
    progress: number;
    course: CourseProgress;
}

interface Student {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    points: number;
    enrollments: Enrollment[];
}

export default function AdminStudentProgressPage() {
    const { t } = useLanguage();
    const token = useToken();
    const [students, setStudents] = useState<Student[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        if (token) {
            fetch(`${import.meta.env.VITE_API_URL}/users/students-progress`, {
                headers: { Authorization: `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => {
                    setStudents(data);
                    setLoading(false);
                })
                .catch(err => {
                    console.error("Failed to fetch students", err);
                    setLoading(false);
                });
        }
    }, [token]);

    const filteredStudents = students.filter(s =>
        `${s.firstName} ${s.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6 p-6">
            <div className="flex items-center gap-4">
                <Link to="/admin" className="p-2 rounded-lg bg-white/5 hover:bg-white/10 transition text-gray-400 hover:text-white">
                    <ChevronLeft size={24} />
                </Link>
                <div>
                    <h1 className="text-3xl font-bold text-white flex items-center gap-3">
                        <GraduationCap className="text-primary" /> {t.ADMIN.STUDENT_PROGRESS}
                    </h1>
                    <p className="text-gray-400">{t.ADMIN.STUDENT_PROGRESS_DESC}</p>
                </div>
            </div>

            {/* Search Bar */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                <input
                    type="text"
                    placeholder={t.ADMIN.SEARCH_PLACEHOLDER}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-background-card border border-background-border rounded-xl py-3 pl-10 pr-4 text-white placeholder-gray-500 focus:outline-none focus:border-primary/50 transition"
                />
            </div>

            {loading ? (
                <div className="text-center py-20 text-gray-500 animate-pulse">{t.ADMIN.LOADING_STUDENTS}</div>
            ) : (
                <div className="grid grid-cols-1 gap-6">
                    {filteredStudents.length === 0 ? (
                        <div className="text-center py-20 text-gray-500 border border-dashed border-gray-800 rounded-xl">
                            {t.ADMIN.NO_STUDENTS}
                        </div>
                    ) : (
                        filteredStudents.map(student => (
                            <div key={student.id} className="bg-background-card/50 backdrop-blur-sm border border-background-border rounded-xl p-6 shadow-lg hover:border-primary/20 transition group">
                                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                                    {/* Student Info */}
                                    <div className="flex items-start gap-4 min-w-[200px]">
                                        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center text-xl font-bold text-white shadow-inner border border-white/5 uppercase">
                                            {`${student.firstName?.charAt(0) || ''}${student.lastName?.charAt(0) || ''}`}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-bold text-white group-hover:text-primary transition-colors">{student.firstName} {student.lastName}</h3>
                                            <p className="text-sm text-gray-400">{student.email}</p>
                                            <div className="flex items-center gap-2 mt-2 bg-yellow-500/10 w-fit px-2 py-1 rounded text-xs font-bold text-yellow-500 border border-yellow-500/20">
                                                <Star size={12} fill="currentColor" /> {student.points} {t.ADMIN.POINTS}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Enrollments Grid */}
                                    <div className="flex-1 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                        {student.enrollments.length > 0 ? (
                                            student.enrollments.map((enrollment, idx) => (
                                                <div key={idx} className={`p-3 rounded-lg border flex flex-col justify-between h-full ${enrollment.status === 'COMPLETED' ? 'bg-green-500/5 border-green-500/20' : 'bg-black/20 border-white/5'}`}>
                                                    <div>
                                                        <div className="text-xs text-gray-500 flex items-center gap-1 mb-1">
                                                            <BookOpen size={10} /> {t.ADMIN.COURSE_LABEL}
                                                        </div>
                                                        <h4 className="text-sm font-medium text-gray-200 line-clamp-1" title={enrollment.course.title}>{enrollment.course.title}</h4>
                                                    </div>

                                                    <div className="mt-3 flex items-center justify-between">
                                                        {enrollment.status === 'COMPLETED' ? (
                                                            <span className="flex items-center gap-1 text-[10px] font-bold text-green-400 uppercase bg-green-500/10 px-2 py-0.5 rounded-full">
                                                                <CheckCircle size={10} /> {t.ADMIN.COMPLETED}
                                                            </span>
                                                        ) : (
                                                            <span className="flex items-center gap-1 text-[10px] font-bold text-blue-400 uppercase bg-blue-500/10 px-2 py-0.5 rounded-full">
                                                                <Clock size={10} /> {t.ADMIN.IN_PROGRESS}
                                                            </span>
                                                        )}
                                                        {enrollment.status !== 'COMPLETED' && (
                                                            <span className="text-xs font-mono text-gray-500">{enrollment.progress}%</span>
                                                        )}
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="col-span-full h-full flex items-center justify-center text-sm text-gray-600 italic bg-black/10 rounded-lg p-4">
                                                <AlertCircle size={16} className="mr-2" /> {t.ADMIN.NO_ENROLLMENTS}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
}
