import { useState, useEffect, type FC } from 'react';
import { useLanguage } from '@presentation/context/LanguageContext';

interface PasswordStrengthIndicatorProps {
    password: string;
}

interface StrengthCriteria {
    hasMinLength: boolean;
    hasUppercase: boolean;
    hasLowercase: boolean;
    hasNumber: boolean;
}

export const PasswordStrengthIndicator: FC<PasswordStrengthIndicatorProps> = ({ password }) => {
    const { t } = useLanguage();
    const [strength, setStrength] = useState<number>(0);
    const [criteria, setCriteria] = useState<StrengthCriteria>({
        hasMinLength: false,
        hasUppercase: false,
        hasLowercase: false,
        hasNumber: false,
    });

    useEffect(() => {
        const newCriteria: StrengthCriteria = {
            hasMinLength: password.length >= 8,
            hasUppercase: /[A-Z]/.test(password),
            hasLowercase: /[a-z]/.test(password),
            hasNumber: /\d/.test(password),
        };

        setCriteria(newCriteria);

        const strengthScore = Object.values(newCriteria).filter(Boolean).length;
        setStrength(strengthScore);
    }, [password]);

    const getStrengthLabel = (): string => {
        if (strength === 0) return '';
        if (strength <= 2) return t.AUTH.WEAK;
        if (strength === 3) return t.AUTH.MEDIUM;
        return t.AUTH.STRONG;
    };

    const getStrengthColorClass = (): string => {
        if (strength <= 2) return 'bg-red-500';
        if (strength === 3) return 'bg-amber-500';
        return 'bg-emerald-500';
    };

    const getStrengthTextColorClass = (): string => {
        if (strength <= 2) return 'text-red-500';
        if (strength === 3) return 'text-amber-500';
        return 'text-emerald-500';
    };

    if (!password) return null;

    return (
        <div className="mt-2">
            <div className="w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-sm overflow-hidden">
                <div
                    className={`h-full transition-all duration-300 ease-in-out ${getStrengthColorClass()}`}
                    style={{
                        width: `${(strength / 4) * 100}%`,
                    }}
                />
            </div>

            {strength > 0 && (
                <div className={`text-sm font-semibold mt-1 ${getStrengthTextColorClass()}`}>
                    {getStrengthLabel()}
                </div>
            )}

            <ul className="list-none p-0 mt-2 text-sm text-gray-500 dark:text-gray-400">
                <li className={`my-1 transition-colors duration-200 ease-in-out ${criteria.hasMinLength ? 'text-emerald-500 font-medium' : ''}`}>
                    {criteria.hasMinLength ? '✓' : '○'} {t.AUTH.MIN_CHARS}
                </li>
                <li className={`my-1 transition-colors duration-200 ease-in-out ${criteria.hasUppercase ? 'text-emerald-500 font-medium' : ''}`}>
                    {criteria.hasUppercase ? '✓' : '○'} {t.AUTH.MIN_UPPERCASE}
                </li>
                <li className={`my-1 transition-colors duration-200 ease-in-out ${criteria.hasLowercase ? 'text-emerald-500 font-medium' : ''}`}>
                    {criteria.hasLowercase ? '✓' : '○'} {t.AUTH.MIN_LOWERCASE}
                </li>
                <li className={`my-1 transition-colors duration-200 ease-in-out ${criteria.hasNumber ? 'text-emerald-500 font-medium' : ''}`}>
                    {criteria.hasNumber ? '✓' : '○'} {t.AUTH.MIN_NUMBER}
                </li>
            </ul>
        </div>
    );
};
