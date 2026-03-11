import React, { createContext, useContext, useState } from 'react';
import { AppStringsES } from '@presentation/assets/text/es';
import { AppStringsEN } from '@presentation/assets/text/en';

type Language = 'es' | 'en';
type Translations = typeof AppStringsES;

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: Translations;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations: Record<Language, Translations> = {
    es: AppStringsES,
    en: AppStringsEN,
};

// Obtenemos el idioma predeterminado
const getDefaultLanguage = (): Language => {
    const savedLanguage = localStorage.getItem('appLanguage') as Language;
    if (savedLanguage && (savedLanguage === 'es' || savedLanguage === 'en')) {
        return savedLanguage;
    }
    return 'es';
};

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [language, setLanguageState] = useState<Language>(getDefaultLanguage);

    const setLanguage = (lang: Language) => {
        setLanguageState(lang);
        localStorage.setItem('appLanguage', lang);
    };

    const t = translations[language];

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};

// Exportar una función utilitaria para usar fuera del ciclo de React (ej: utilidades/notificaciones)
// Esto retornará la traducción activa en el momento de invocación basándose en el caché local.
export const getTranslations = (): Translations => {
    return translations[getDefaultLanguage()];
};
