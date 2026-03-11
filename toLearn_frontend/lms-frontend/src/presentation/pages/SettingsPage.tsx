import React, { useState } from 'react';
import { useLanguage } from '@presentation/context/LanguageContext';
import { useToast } from '@presentation/context/ToastContext';
import { Globe, Moon, Bell } from 'lucide-react';

const SettingsPage: React.FC = () => {
    const { language, setLanguage, t } = useLanguage();
    const { success } = useToast();

    const [selectedLanguage, setSelectedLanguage] = useState(language);

    const handleLanguageChange = (lang: 'es' | 'en') => {
        setSelectedLanguage(lang);
        setLanguage(lang);
        setTimeout(() => {
            success(lang === 'es' ? 'Idioma actualizado' : 'Language updated');
        }, 100);
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-fade-in pb-16">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">{t.SETTINGS.TITLE}</h1>
                <p className="text-gray-400">
                    {t.SETTINGS.LANGUAGE_DESC}
                </p>
            </header>

            <div className="space-y-6">

                {/* Panel de Idioma */}
                <section className="bg-gray-800/50 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-6 shadow-xl">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-purple-500/20 rounded-lg">
                            <Globe className="text-purple-400" size={24} />
                        </div>
                        <h2 className="text-xl font-semibold text-white">{t.SETTINGS.LANGUAGE_LABEL}</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <button
                            onClick={() => handleLanguageChange('es')}
                            className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-200 ${selectedLanguage === 'es'
                                ? 'bg-purple-600/20 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.15)] text-white'
                                : 'bg-gray-800/80 border-gray-700 hover:border-gray-600 text-gray-300 hover:text-white'
                                }`}
                        >
                            <span className="font-medium text-lg">{t.SETTINGS.SPANISH}</span>
                            {selectedLanguage === 'es' && (
                                <span className="flex h-3 w-3 rounded-full bg-purple-500 relative">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                                </span>
                            )}
                        </button>

                        <button
                            onClick={() => handleLanguageChange('en')}
                            className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-200 ${selectedLanguage === 'en'
                                ? 'bg-purple-600/20 border-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.15)] text-white'
                                : 'bg-gray-800/80 border-gray-700 hover:border-gray-600 text-gray-300 hover:text-white'
                                }`}
                        >
                            <span className="font-medium text-lg">{t.SETTINGS.ENGLISH}</span>
                            {selectedLanguage === 'en' && (
                                <span className="flex h-3 w-3 rounded-full bg-purple-500 relative">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
                                </span>
                            )}
                        </button>
                    </div>
                </section>

                {/* Futuras Configuraciones - Placeholder Estilizado */}
                <section className="bg-gray-800/30 border border-gray-700/30 rounded-2xl p-6 opacity-60 pointer-events-none">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-gray-700 rounded-lg">
                            <Moon className="text-gray-400" size={24} />
                        </div>
                        <h2 className="text-xl font-semibold text-gray-400">{t.SETTINGS.APPEARANCE}</h2>
                    </div>
                    <div className="p-4 bg-gray-800/50 rounded-xl border border-gray-700/50 flex justify-between items-center">
                        <span className="text-gray-500">{t.SETTINGS.DARK_MODE} ({t.SETTINGS.DEFAULT})</span>
                        <div className="w-10 h-5 bg-purple-500/50 rounded-full relative">
                            <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div>
                        </div>
                    </div>
                </section>

                <section className="bg-gray-800/30 border border-gray-700/30 rounded-2xl p-6 opacity-60 pointer-events-none">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="p-2 bg-gray-700 rounded-lg">
                            <Bell className="text-gray-400" size={24} />
                        </div>
                        <h2 className="text-xl font-semibold text-gray-400">{t.SETTINGS.NOTIFICATIONS}</h2>
                    </div>
                    <div className="p-4 bg-gray-800/50 rounded-xl border border-gray-700/50 flex justify-between items-center">
                        <span className="text-gray-500">{t.SETTINGS.EMAIL_NOTIFICATIONS}</span>
                        <div className="w-10 h-5 bg-purple-500/50 rounded-full relative">
                            <div className="absolute right-1 top-1 w-3 h-3 bg-white rounded-full"></div>
                        </div>
                    </div>
                </section>

            </div>
        </div>
    );
};

export default SettingsPage;
