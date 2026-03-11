import { X } from 'lucide-react';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title?: string;
    children: React.ReactNode;
    footer?: React.ReactNode;
    size?: 'small' | 'medium' | 'large' | 'xlarge' | 'full';
}

export function Modal({ isOpen, onClose, title, children, footer, size = 'medium' }: ModalProps) {
    useEffect(() => {
        const handleEscape = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };

        document.addEventListener('keydown', handleEscape);
        return () => document.removeEventListener('keydown', handleEscape);
    }, [isOpen, onClose]);

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    const sizes = {
        small: 'max-w-md max-h-[90vh]',
        medium: 'max-w-2xl max-h-[90vh]',
        large: 'max-w-4xl max-h-[90vh]',
        xlarge: 'max-w-6xl max-h-[95vh]',
        full: 'max-w-[95vw] h-[95vh]'
    };

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const content = (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn"
            onClick={handleBackdropClick}
        >
            <div
                className={`
                    ${sizes[size]} w-full flex flex-col
                    bg-background-card border border-background-border
                    rounded-lg shadow-2xl
                    transform transition-all duration-300
                    animate-slideIn
                `}
            >
                {/* Header */}
                {title && (
                    <div className="flex-shrink-0 flex items-center justify-between p-6 border-b border-background-border">
                        <h2 className="text-2xl font-bold text-white">{title}</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-white transition p-1 rounded-lg hover:bg-gray-700"
                            aria-label="Cerrar modal"
                        >
                            <X size={24} />
                        </button>
                    </div>
                )}

                {/* Body */}
                <div className="flex-1 p-6 overflow-y-auto custom-scrollbar">
                    {children}
                </div>

                {/* Footer */}
                {footer && (
                    <div className="flex-shrink-0 flex items-center justify-end gap-3 p-6 border-t border-background-border">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );

    return createPortal(content, document.body);
}
