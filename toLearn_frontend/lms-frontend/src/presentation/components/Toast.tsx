import { useEffect } from 'react';
import { AppIcons } from '@presentation/assets/icons/AppIcons';

interface ToastProps {
    isOpen: boolean;
    onClose: () => void;
    message: string;
    type?: 'success' | 'error' | 'warning' | 'info';
    duration?: number;
}

export default function Toast({ isOpen, onClose, message, type = 'info', duration = 3000 }: ToastProps) {
    useEffect(() => {
        if (isOpen) {
            const timer = setTimeout(() => {
                onClose();
            }, duration);

            return () => clearTimeout(timer);
        }
    }, [isOpen, onClose, duration]);

    if (!isOpen) return null;

    // Using Design System naming conventions and Tailwind config
    const variants = {
        success: 'bg-success text-white border-green-700',
        error: 'bg-danger text-white border-red-700',
        warning: 'bg-yellow-600 text-white border-yellow-700',
        info: 'bg-primary text-white border-blue-700'
    };

    const icon = {
        success: AppIcons.CHECK,
        error: AppIcons.ERROR,
        warning: AppIcons.WARNING,
        info: AppIcons.INFO
    }[type];

    return (
        <div className="fixed top-4 right-4 z-50 animate-slideIn">
            <div className={`${variants[type]} px-6 py-4 rounded-lg shadow-2xl flex items-center gap-3 min-w-[300px] max-w-md border`}>
                <span className="text-2xl">{icon}</span>
                <p className="flex-1 font-medium">{message}</p>
                <button
                    onClick={onClose}
                    className="text-white/80 hover:text-white transition ml-2 font-bold"
                >
                    ✕
                </button>
            </div>
        </div>
    );
}
