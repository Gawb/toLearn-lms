import React, { useState, useEffect } from "react";
import { User, Mail, Phone, Shield } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useUpdateProfile } from "../hooks/mutations/useUpdateProfile";
import { useLanguage } from '@presentation/context/LanguageContext';

const ProfilePage: React.FC = () => {
    const { t } = useLanguage();
    const { user, role, userId } = useAuth();
    const { mutate: updateProfile, isPending } = useUpdateProfile();

    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({
        firstName: "",
        lastName: "",
        phone: "",
    });

    useEffect(() => {
        if (user) {
            setFormData({
                firstName: user.firstName || "",
                lastName: user.lastName || "",
                phone: (user as any).phone || "",
            });
        }
    }, [user]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!userId) return;

        updateProfile(
            { id: userId, data: formData },
            {
                onSuccess: () => {
                    setIsEditing(false);
                }
            }
        );
    };

    if (!user) {
        return (
            <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 mt-16 text-center text-gray-500">
                {t.COMMON.LOADING || "Cargando..."}
            </div>
        );
    }

    return (
        <div className="min-h-screen py-10 px-4 sm:px-6 lg:px-8 mt-16 animate-fadeIn">
            <div className="max-w-3xl mx-auto">
                <div className="bg-background-card border border-background-border shadow-xl rounded-2xl overflow-hidden">
                    {/* Header Banner */}
                    <div className="h-32 bg-gradient-to-r from-primary to-primary-hover relative">
                        <div className="absolute -bottom-12 left-8">
                            <div className="w-24 h-24 bg-background-card rounded-full flex items-center justify-center border-4 border-background shadow-lg">
                                <div className="w-20 h-20 bg-gradient-to-tr from-gray-700 to-gray-600 rounded-full flex items-center justify-center text-3xl font-bold text-white uppercase shadow-inner">
                                    {user.firstName ? user.firstName.charAt(0) : "U"}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="pt-16 pb-8 px-8 flex justify-between items-start">
                        <div>
                            <h1 className="text-2xl font-bold text-white">
                                {user.firstName} {user.lastName}
                            </h1>
                            <p className="text-gray-400 mt-1 flex items-center gap-2">
                                <Mail size={16} />
                                {user.email}
                            </p>
                        </div>
                        {!isEditing && (
                            <button
                                onClick={() => setIsEditing(true)}
                                className="bg-white/5 hover:bg-white/10 text-white border border-white/10 px-4 py-2 rounded-lg transition text-sm font-medium flex items-center gap-2"
                            >
                                <User size={16} />
                                {t.PROFILE.EDIT}
                            </button>
                        )}
                    </div>

                    <hr className="border-background-border" />

                    <div className="p-8">
                        {isEditing ? (
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">
                                            {t.PROFILE.FIRST_NAME}
                                        </label>
                                        <input
                                            type="text"
                                            name="firstName"
                                            value={formData.firstName}
                                            onChange={handleChange}
                                            required
                                            className="w-full bg-background border border-background-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary transition"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-400 mb-2">
                                            {t.PROFILE.LAST_NAME}
                                        </label>
                                        <input
                                            type="text"
                                            name="lastName"
                                            value={formData.lastName}
                                            onChange={handleChange}
                                            required
                                            className="w-full bg-background border border-background-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary transition"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-sm font-medium text-gray-400 mb-2">
                                            {t.PROFILE.PHONE}
                                        </label>
                                        <input
                                            type="tel"
                                            name="phone"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            className="w-full bg-background border border-background-border rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary transition"
                                        />
                                    </div>
                                </div>

                                <div className="flex justify-end gap-4 mt-8 pt-6 border-t border-background-border">
                                    <button
                                        type="button"
                                        onClick={() => setIsEditing(false)}
                                        disabled={isPending}
                                        className="px-6 py-2 rounded-lg text-gray-300 hover:text-white bg-transparent hover:bg-white/5 transition font-medium"
                                    >
                                        {t.PROFILE.CANCEL}
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isPending}
                                        className="bg-primary hover:bg-primary-hover text-white px-6 py-2 rounded-lg transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isPending ? t.PROFILE.SAVING : t.PROFILE.SAVE}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="space-y-8">
                                <h2 className="text-xl font-bold text-white mb-6">{t.PROFILE.TITLE}</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="bg-black/20 p-5 rounded-xl border border-white/5 flex items-start gap-4">
                                        <div className="p-3 bg-primary/10 text-primary rounded-lg border border-primary/20">
                                            <User size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500 mb-1">{t.PROFILE.FIRST_NAME} / {t.PROFILE.LAST_NAME}</p>
                                            <p className="font-semibold text-white">{user.firstName} {user.lastName}</p>
                                        </div>
                                    </div>

                                    <div className="bg-black/20 p-5 rounded-xl border border-white/5 flex items-start gap-4">
                                        <div className="p-3 bg-blue-500/10 text-blue-400 rounded-lg border border-blue-500/20">
                                            <Phone size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500 mb-1">{t.PROFILE.PHONE}</p>
                                            <p className="font-semibold text-white">{(user as any).phone || "No especificado"}</p>
                                        </div>
                                    </div>

                                    <div className="bg-black/20 p-5 rounded-xl border border-white/5 flex items-start gap-4">
                                        <div className="p-3 bg-purple-500/10 text-purple-400 rounded-lg border border-purple-500/20">
                                            <Mail size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500 mb-1">{t.PROFILE.EMAIL}</p>
                                            <p className="font-semibold text-white">{user.email}</p>
                                        </div>
                                    </div>

                                    <div className="bg-black/20 p-5 rounded-xl border border-white/5 flex items-start gap-4">
                                        <div className="p-3 bg-green-500/10 text-green-400 rounded-lg border border-green-500/20">
                                            <Shield size={24} />
                                        </div>
                                        <div>
                                            <p className="text-sm text-gray-500 mb-1">{t.PROFILE.ROLE}</p>
                                            <p className="font-semibold text-white uppercase text-sm tracking-wider">{role}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfilePage;
