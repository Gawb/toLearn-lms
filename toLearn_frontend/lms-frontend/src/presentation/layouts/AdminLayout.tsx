import { Outlet, Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@presentation/context/AuthContext";
import { useLanguage } from '../context/LanguageContext';
import {
    LayoutDashboard,
    Users,
    BookOpen,
    LogOut,
    Rocket
} from "lucide-react";

export default function AdminLayout() {
    const { t } = useLanguage();
    const { logout } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const isActive = (path: string) => location.pathname === path;

    const navItems = [
        { path: "/admin", label: t.ADMIN.DASHBOARD, icon: LayoutDashboard },
        { path: "/admin/users", label: t.ADMIN.USERS_LABEL, icon: Users },
        { path: "/admin/courses", label: t.DASHBOARD.COURSES, icon: BookOpen },
        // { path: "/admin/settings", label: "Configuración", icon: Settings },
    ];

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <div className="flex h-screen bg-background text-white overflow-hidden">
            {/* Sidebar */}
            <aside className="w-64 bg-background-card border-r border-background-border flex flex-col shadow-2xl z-20">
                {/* Logo Area */}
                <div className="p-6 border-b border-background-border flex items-center gap-3">
                    <Rocket className="text-primary h-8 w-8" />
                    <div>
                        <h1 className="font-bold text-xl tracking-tight">LMS Admin</h1>
                        <span className="text-xs text-gray-400 font-mono">v1.0.0</span>
                    </div>
                </div>

                {/* Navigation Items */}
                <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
                    {navItems.map((item) => {
                        const Icon = item.icon;
                        const active = isActive(item.path);
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${active
                                    ? "bg-primary/20 text-primary border border-primary/30 shadow-[0_0_15px_rgba(59,130,246,0.2)]"
                                    : "text-gray-400 hover:bg-gray-800 hover:text-white"
                                    }`}
                            >
                                <Icon size={20} className={active ? "text-primary" : "text-gray-500 group-hover:text-white"} />
                                <span className="font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* User Info & Logout */}
                <div className="p-4 border-t border-background-border">
                    <div className="bg-background-input p-4 rounded-xl border border-gray-700 mb-2">
                        <p className="text-sm font-semibold text-white">{t.COMMON.ROLES.ADMIN}</p>
                        <p className="text-xs text-gray-400">admin@system.com</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 text-red-400 hover:bg-red-500/10 hover:text-red-300 rounded-lg transition-colors border border-transparent hover:border-red-500/20"
                    >
                        <LogOut size={18} />
                        <span>{t.AUTH.LOGOUT}</span>
                    </button>
                    <Link to="/" className="mt-2 block text-center text-xs text-gray-500 hover:text-primary transition-colors">
                        {t.ADMIN.BACK_TO_PUBLIC}
                    </Link>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 overflow-auto bg-background relative">
                {/* Header (Mobile menu trigger could go here) */}

                {/* Content */}
                <div className="p-8 pb-20 max-w-7xl mx-auto animate-fadeIn">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
