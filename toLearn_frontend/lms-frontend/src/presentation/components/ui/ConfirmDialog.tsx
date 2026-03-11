import { Modal } from './Modal';
import { Button } from './Button';
import { AlertTriangle, XCircle, Info } from 'lucide-react';

interface ConfirmDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
    variant?: 'danger' | 'warning' | 'info';
    confirmText?: string;
    cancelText?: string;
}

export function ConfirmDialog({
    isOpen,
    onClose,
    onConfirm,
    title,
    message,
    variant = 'warning',
    confirmText = 'Confirmar',
    cancelText = 'Cancelar'
}: ConfirmDialogProps) {
    const variants = {
        danger: {
            icon: <XCircle className="text-red-500" size={48} />,
            confirmVariant: 'danger' as const
        },
        warning: {
            icon: <AlertTriangle className="text-yellow-500" size={48} />,
            confirmVariant: 'primary' as const
        },
        info: {
            icon: <Info className="text-blue-500" size={48} />,
            confirmVariant: 'primary' as const
        }
    };

    const config = variants[variant];

    const handleConfirm = () => {
        onConfirm();
        onClose();
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            size="small"
            footer={
                <>
                    <Button variant="outline" onClick={onClose}>
                        {cancelText}
                    </Button>
                    <Button variant={config.confirmVariant} onClick={handleConfirm}>
                        {confirmText}
                    </Button>
                </>
            }
        >
            <div className="text-center py-4">
                <div className="flex justify-center mb-4">
                    {config.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{title}</h3>
                <p className="text-gray-400">{message}</p>
            </div>
        </Modal>
    );
}
