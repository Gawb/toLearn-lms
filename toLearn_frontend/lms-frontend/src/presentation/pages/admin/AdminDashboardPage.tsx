import { Link } from "react-router-dom";
import { Users, BookOpen, Activity, TrendingUp, Server } from "lucide-react";
import { useUserManagementViewModel } from "@presentation/hooks/useUserManagementViewModel";
import { useCourses } from "@presentation/hooks/queries/useCourses";
import { useLanguage } from '@presentation/context/LanguageContext';

export default function AdminDashboardPage() {
    const { t } = useLanguage();
    const { users, loading: loadingUsers } = useUserManagementViewModel();
    const { data: courses, isLoading: loadingCourses } = useCourses();

    const totalUsers = users.length;
    const totalCourses = courses?.length || 0;

    const stats = [
        {
            label: t.ADMIN.TOTAL_USERS,
            value: loadingUsers ? "..." : totalUsers,
            icon: Users,
            color: "text-blue-400",
            bg: "bg-blue-500/10",
            border: "border-blue-500/20",
            trend: t.ADMIN.TREND_USERS,
            trendColor: "text-green-400",
            sparkline: "M0 20 Q10 10 20 15 T40 10 T60 5 T80 15 T100 0"
        },
        {
            label: t.ADMIN.ACTIVE_COURSES,
            value: loadingCourses ? "..." : totalCourses,
            icon: BookOpen,
            color: "text-purple-400",
            bg: "bg-purple-500/10",
            border: "border-purple-500/20",
            trend: t.ADMIN.TREND_COURSES,
            trendColor: "text-purple-300",
            sparkline: "M0 25 Q20 20 40 25 T80 10 T100 5"
        },
        {
            label: t.ADMIN.COMPLETION_RATE,
            value: t.ADMIN.RATE_VALUE,
            icon: TrendingUp,
            color: "text-emerald-400",
            bg: "bg-emerald-500/10",
            border: "border-emerald-500/20",
            trend: t.ADMIN.TREND_RATE,
            trendColor: "text-emerald-300",
            sparkline: "M0 30 L20 20 L40 25 L60 15 L80 10 L100 0"
        },
        {
            label: t.ADMIN.SYSTEM_LOAD,
            value: t.ADMIN.LOAD_VALUE,
            icon: Activity,
            color: "text-amber-400",
            bg: "bg-amber-500/10",
            border: "border-amber-500/20",
            trend: t.ADMIN.TREND_LOAD,
            trendColor: "text-gray-400",
            sparkline: "M0 15 L10 15 L20 5 L30 25 L40 15 L50 15 L60 15 L70 5 L80 25 L90 15 L100 15"
        }
    ];

    return (
        <div className="space-y-8 p-2">
            <div className="flex justify-between items-end">
                <div>
                    <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
                        <Server className="text-primary" /> {t.ADMIN.DASHBOARD_TITLE}
                    </h2>
                    <p className="text-gray-400">{t.ADMIN.DASHBOARD_DESC}</p>
                </div>
                <div className="flex gap-2">
                    <span className="flex items-center gap-2 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-xs font-bold animate-pulse">
                        <div className="w-2 h-2 rounded-full bg-green-500"></div>
                        {t.ADMIN.SYSTEM_STATUS.toUpperCase()}
                    </span>
                </div>
            </div>

            {/* Stats Grid with Sparklines */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <div key={index} className={`bg-background-card/50 backdrop-blur-sm p-6 rounded-2xl border ${stat.border} shadow-lg relative overflow-hidden group hover:border-opacity-50 transition-all`}>
                            {/* Background decoration */}
                            <div className={`absolute -right-4 -top-4 w-24 h-24 rounded-full ${stat.bg} blur-2xl opacity-50 group-hover:opacity-100 transition-opacity`}></div>

                            <div className="flex justify-between items-start mb-4 relative z-10">
                                <div className={`p-3 rounded-xl ${stat.bg} backdrop-blur-md`}>
                                    <Icon className={`w-6 h-6 ${stat.color}`} />
                                </div>
                                <span className={`text-xs font-medium ${stat.trendColor} bg-black/30 px-2 py-1 rounded-lg border border-white/5`}>
                                    {stat.trend}
                                </span>
                            </div>

                            <div className="relative z-10">
                                <h3 className="text-3xl font-bold text-white tracking-tight mb-1">{stat.value}</h3>
                                <p className="text-sm font-medium text-gray-400">{stat.label}</p>
                            </div>

                            {/* Sparkline SVG */}
                            <div className="absolute bottom-0 left-0 right-0 h-16 opacity-30 group-hover:opacity-50 transition-opacity">
                                <svg width="100%" height="100%" viewBox="0 0 100 30" preserveAspectRatio="none">
                                    <path
                                        d={stat.sparkline}
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        className={stat.color}
                                        vectorEffect="non-scaling-stroke"
                                    />
                                    <path
                                        d={`${stat.sparkline} L100 30 L0 30 Z`}
                                        fill="currentColor"
                                        className={stat.color}
                                        fillOpacity="0.2"
                                    />
                                </svg>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Users List */}
                <div className="lg:col-span-2 bg-background-card/80 backdrop-blur-sm rounded-2xl border border-background-border shadow-xl overflow-hidden">
                    <div className="p-6 border-b border-background-border flex justify-between items-center bg-black/20">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                            <Users size={18} className="text-blue-400" /> {t.ADMIN.RECENT_USERS}
                        </h3>
                        <Link to="/admin/users" className="text-xs font-bold text-primary hover:text-primary-light transition uppercase tracking-wider">{t.ADMIN.VIEW_DIRECTORY}</Link>
                    </div>
                    <div className="divide-y divide-gray-800">
                        {loadingUsers ? (
                            <div className="text-center text-gray-500 py-8">{t.COMMON.LOADING}</div>
                        ) : users.slice(0, 5).map((user) => (
                            <div key={user.id} className="flex items-center justify-between p-4 hover:bg-white/5 transition group">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 flex items-center justify-center font-bold text-white shadow-inner border border-white/5">
                                        {user.firstName ? user.firstName.charAt(0).toUpperCase() : 'U'}
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-white group-hover:text-primary transition-colors">{user.firstName} {user.lastName}</p>
                                        <p className="text-xs text-gray-500">{user.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="text-xs text-gray-600 font-mono">ID: {user.id.substring(0, 6)}...</span>
                                    <span className={`text-xs px-2 py-1 rounded-md border ${user.role === 'admin' ? 'border-purple-500/30 text-purple-400 bg-purple-500/10 shadow-[0_0_10px_rgba(168,85,247,0.2)]' :
                                        user.role === 'teacher' ? 'border-blue-500/30 text-blue-400 bg-blue-500/10' :
                                            'border-green-500/30 text-green-400 bg-green-500/10'
                                        }`}>
                                        {user.role}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Quick Actions & System Health */}
                <div className="space-y-6">
                    <div className="bg-gradient-to-br from-background-card to-background-input p-6 rounded-2xl border border-background-border shadow-xl">
                        <h3 className="text-lg font-bold text-white mb-4">{t.ADMIN.QUICK_ACTIONS}</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <Link to="/create" className="p-4 bg-primary/10 border border-primary/20 rounded-xl hover:bg-primary/20 transition flex flex-col items-center gap-2 group hover:shadow-lg hover:shadow-primary/10 hover:-translate-y-1">
                                <BookOpen className="text-primary group-hover:scale-110 transition-transform" />
                                <span className="text-xs font-bold text-white uppercase tracking-wide">{t.ADMIN.CREATE_COURSE}</span>
                            </Link>
                            <Link to="/admin/users" className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl hover:bg-blue-500/20 transition flex flex-col items-center gap-2 group hover:shadow-lg hover:shadow-blue-500/10 hover:-translate-y-1">
                                <Users className="text-blue-400 group-hover:scale-110 transition-transform" />
                                <span className="text-xs font-bold text-white uppercase tracking-wide">{t.ADMIN.USERS_LABEL}</span>
                            </Link>
                            <Link to="/admin/students-progress" className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl hover:bg-amber-500/20 transition flex flex-col items-center gap-2 group hover:shadow-lg hover:shadow-amber-500/10 hover:-translate-y-1 col-span-2">
                                <TrendingUp className="text-amber-400 group-hover:scale-110 transition-transform" />
                                <span className="text-xs font-bold text-white uppercase tracking-wide">{t.ADMIN.STUDENT_PROGRESS}</span>
                            </Link>
                        </div>
                    </div>

                    <div className="bg-background-card/80 backdrop-blur-sm p-6 rounded-2xl border border-background-border shadow-xl">
                        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                            <Activity size={18} className="text-amber-400" /> {t.ADMIN.SYSTEM_STATUS}
                        </h3>
                        <div className="space-y-4">
                            {[
                                { label: t.ADMIN.API_SERVER, status: t.ADMIN.ONLINE, color: "text-green-400", time: t.ADMIN.UPTIME },
                                { label: t.ADMIN.DATABASE, status: t.ADMIN.CONNECTED, color: "text-green-400", time: t.ADMIN.LATENCY },
                                { label: t.ADMIN.STORAGE, status: t.ADMIN.HEALTHY, color: "text-blue-400", time: t.ADMIN.STORAGE_USED },
                            ].map((item, i) => (
                                <div key={i} className="flex justify-between items-center p-3 bg-black/20 rounded-lg border border-white/5">
                                    <div className="flex items-center gap-3">
                                        <div className={`w-2 h-2 rounded-full ${item.label === t.ADMIN.API_SERVER ? 'bg-green-400 animate-pulse' : 'bg-gray-500'}`}></div>
                                        <span className="text-sm font-medium text-gray-300">{item.label}</span>
                                    </div>
                                    <div className="text-right">
                                        <div className={`text-xs font-bold ${item.color}`}>{item.status}</div>
                                        <div className="text-[10px] text-gray-500">{item.time}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
