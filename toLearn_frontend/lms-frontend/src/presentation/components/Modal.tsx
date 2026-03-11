import { useLanguage } from '@presentation/context/LanguageContext';
import { Button } from "@presentation/components/ui/Button";
import { X } from "lucide-react";

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm?: () => void;
    title: string;
    message?: string | React.ReactNode;
    children?: React.ReactNode;
    confirmText?: string;
    cancelText?: string;
    type?: 'danger' | 'warning' | 'info' | 'primary';
    showConfirm?: boolean;         // Added to support ManageWeightsModal usage
    disableConfirm?: boolean;      // Added to support ManageWeightsModal usage
}

export default function Modal({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    children,
    confirmText,
    cancelText,
    type = 'danger',
    showConfirm,
    disableConfirm
}: ModalProps) {
    const { t } = useLanguage();
    const finalConfirmText = confirmText || t.COMMON.CONFIRM;
    const finalCancelText = cancelText || t.COMMON.CANCEL;
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fadeIn">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative bg-gray-800 rounded-xl shadow-2xl border border-gray-700 max-w-md w-full p-6 animate-scaleIn">
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
                    aria-label="Cerrar modal"
                >
                    <X size={24} />
                </button>
                <h3 className="text-2xl font-bold text-white mb-3 flex items-center gap-2">{title}</h3>
                {message && <div className="text-gray-300 mb-6">{message}</div>}
                {children && <div className="mb-6">{children}</div>}

                {(onConfirm || showConfirm) && (
                    <div className="flex gap-3">
                        <Button
                            variant="ghost"
                            onClick={onClose}
                            className="flex-1 bg-gray-600 hover:bg-gray-500 text-white"
                        >
                            {finalCancelText}
                        </Button>
                        <Button
                            variant={type === 'danger' ? 'danger' : 'primary'}
                            onClick={() => {
                                if (onConfirm) onConfirm();
                            }}
                            disabled={disableConfirm}
                            className={`flex-1 ${type === 'warning' ? 'bg-yellow-600 hover:bg-yellow-700' : ''}`}
                        >
                            {finalConfirmText}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
}
