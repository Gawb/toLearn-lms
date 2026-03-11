import { Link } from "react-router-dom";
import { useAuth } from '@presentation/context/AuthContext';
import { AppIcons } from '@presentation/assets/icons/AppIcons';
import { useLanguage } from '@presentation/context/LanguageContext';
import { ChevronDown, LogOut, User as UserIcon, Settings, Star } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export default function Navbar() {
    const { t } = useLanguage();
    const { isAuthenticated, logout, role, user, refreshProfile } = useAuth();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    // Refresh profile on mount or when returning
    useEffect(() => {
        if (isAuthenticated) {
            refreshProfile?.();
        }
    }, [isAuthenticated]);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setDropdownOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const getRoleLabel = () => {
        const roleNormalized = role?.toLowerCase();
        switch (roleNormalized) {
            case 'admin':
                return t.COMMON.ROLES.ADMIN;
            case 'teacher':
                return t.COMMON.ROLES.TEACHER;
            case 'student':
                return t.COMMON.ROLES.STUDENT;
            case 'reviewer':
                return t.COMMON.ROLES.REVIEWER;
            default:
                return t.COMMON.ROLES.USER;
        }
    };

    return (
        <nav className="bg-background-card/80 backdrop-blur-sm border-b border-background-border sticky top-0 z-40">
            <div className="container mx-auto px-4 py-3 flex justify-between items-center">
                {/* Logo */}
                <Link
                    to="/"
                    className="text-2xl font-bold text-primary hover:text-primary-light transition flex items-center gap-2"
                >
                    {AppIcons.ROCKET}
                    <span>LMS Platform</span>
                </Link>

                {/* Navigation Links */}
                <div className="flex items-center gap-6">
                    {isAuthenticated && user && role?.toLowerCase() === 'student' && (
                        <div className="hidden md:flex items-center gap-2 bg-yellow-500/10 px-3 py-1 rounded-full border border-yellow-500/20 text-yellow-400 font-medium text-sm">
                            <Star size={16} fill="currentColor" />
                            <span>{user.points} {t.ADMIN.POINTS}</span>
                        </div>
                    )}

                    <Link
                        to="/"
                        className="text-gray-300 hover:text-white transition font-medium"
                    >
                        {t.NAVBAR.COURSES}
                    </Link>

                    {isAuthenticated && role?.toLowerCase() === 'student' && (
                        <Link
                            to="/my-courses"
                            className="text-gray-300 hover:text-primary transition font-medium flex items-center gap-2"
                        >
                            {AppIcons.GRADUATION}
                            {t.NAVBAR.MY_LEARNINGS}
                        </Link>
                    )}

                    {isAuthenticated && role?.toLowerCase() === 'admin' && (
                        <Link
                            to="/admin"
                            className="text-gray-300 hover:text-primary transition font-medium flex items-center gap-2"
                        >
                            {AppIcons.USER}
                            {t.NAVBAR.ADMIN_PANEL}
                        </Link>
                    )}

                    {/* Auth Section */}
                    {isAuthenticated ? (
                        <div className="flex items-center gap-3">
                            {(role?.toLowerCase() === 'teacher' || role?.toLowerCase() === 'admin') && (
                                <Link
                                    to="/create"
                                    className="bg-primary hover:bg-primary-hover text-white px-4 py-2 rounded-lg transition font-semibold flex items-center gap-2"
                                >
                                    {AppIcons.ADD}
                                    {t.COMMON.CREATE}
                                </Link>
                            )}

                            {/* User Dropdown */}
                            <div className="relative" ref={dropdownRef}>
                                <button
                                    onClick={() => setDropdownOpen(!dropdownOpen)}
                                    className="text-gray-300 hover:text-white transition flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-700/50"
                                >
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-medium text-gray-200">
                                            {t.COMMON.HELLO} {user?.firstName}
                                        </span>
                                        <span className="bg-gray-800 text-gray-300 px-2 py-0.5 rounded-md text-xs font-semibold border border-gray-700">
                                            {getRoleLabel()}
                                        </span>
                                    </div>
                                    <ChevronDown
                                        size={16}
                                        className={`text-gray-400 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
                                    />
                                </button>

                                {/* Dropdown Menu */}
                                {dropdownOpen && (
                                    <div className="absolute right-0 mt-2 w-48 bg-background-card border border-background-border rounded-lg shadow-xl py-2 animate-slideIn">
                                        <Link
                                            to="/profile"
                                            className="flex items-center gap-3 px-4 py-2 text-gray-300 hover:bg-gray-700/50 hover:text-white transition"
                                            onClick={() => setDropdownOpen(false)}
                                        >
                                            <UserIcon size={16} />
                                            {t.NAVBAR.MY_PROFILE}
                                        </Link>
                                        <Link
                                            to="/settings"
                                            className="flex items-center gap-3 px-4 py-2 text-gray-300 hover:bg-gray-700/50 hover:text-white transition"
                                            onClick={() => setDropdownOpen(false)}
                                        >
                                            <Settings size={16} />
                                            {t.NAVBAR.SETTINGS}
                                        </Link>
                                        <hr className="my-2 border-background-border" />
                                        <button
                                            onClick={() => {
                                                logout();
                                                setDropdownOpen(false);
                                            }}
                                            className="w-full flex items-center gap-3 px-4 py-2 text-red-400 hover:bg-red-500/10 hover:text-red-300 transition"
                                        >
                                            <LogOut size={16} />
                                            {t.AUTH.LOGOUT}
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ) : (
                        <Link
                            to="/login"
                            className="bg-primary hover:bg-primary-hover text-white px-6 py-2 rounded-lg transition font-semibold"
                        >
                            {t.AUTH.LOGIN_BTN}
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
}