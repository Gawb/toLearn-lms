import { useToast } from '@presentation/context/ToastContext';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useEffect, useState } from 'react';

interface ToastProps {
    message: string;
    type: 'success' | 'error' | 'warning' | 'info';
    onClose: () => void;
}

function Toast({ message, type, onClose }: ToastProps) {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Trigger animation
        setTimeout(() => setIsVisible(true), 10);
    }, []);

    const handleClose = () => {
        setIsVisible(false);
        setTimeout(onClose, 300); // Wait for animation
    };

    const variants = {
        success: {
            bg: 'bg-green-500/20',
            border: 'border-green-500',
            icon: <CheckCircle className="text-green-500" size={20} />,
            text: 'text-green-400'
        },
        error: {
            bg: 'bg-red-500/20',
            border: 'border-red-500',
            icon: <XCircle className="text-red-500" size={20} />,
            text: 'text-red-400'
        },
        warning: {
            bg: 'bg-yellow-500/20',
            border: 'border-yellow-500',
            icon: <AlertTriangle className="text-yellow-500" size={20} />,
            text: 'text-yellow-400'
        },
        info: {
            bg: 'bg-blue-500/20',
            border: 'border-blue-500',
            icon: <Info className="text-blue-500" size={20} />,
            text: 'text-blue-400'
        }
    };

    const variant = variants[type];

    return (
        <div
            className={`
                ${variant.bg} ${variant.border} ${variant.text}
                border backdrop-blur-sm rounded-lg p-4 shadow-lg
                flex items-center gap-3 min-w-[300px] max-w-md
                transition-all duration-300 transform
                ${isVisible ? 'translate-y-0 opacity-100' : '-translate-y-4 opacity-0'}
            `}
        >
            <div className="flex-shrink-0">{variant.icon}</div>
            <p className="flex-1 text-sm font-medium">{message}</p>
            <button
                onClick={handleClose}
                className="flex-shrink-0 hover:opacity-70 transition"
            >
                <X size={18} />
            </button>
        </div>
    );
}

export function ToastContainer() {
    const { toasts, removeToast } = useToast();

    return (
        <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
            {toasts.map(toast => (
                <Toast
                    key={toast.id}
                    {...toast}
                    onClose={() => removeToast(toast.id)}
                />
            ))}
        </div>
    );
}
