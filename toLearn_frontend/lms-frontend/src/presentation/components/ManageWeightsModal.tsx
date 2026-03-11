import { useState, useEffect } from "react";
import { Modal } from "@presentation/components/ui/Modal";
import { Button } from "@presentation/components/ui/Button";
import type { Module } from '@domain/models/Module';
import { useLanguage } from '@presentation/context/LanguageContext';

interface ManageWeightsModalProps {
    isOpen: boolean;
    onClose: () => void;
    modules: Module[];
    onSave: (weights: { id: string; weight: number }[]) => Promise<boolean>;
    loading?: boolean;
}

export function ManageWeightsModal({ isOpen, onClose, modules, onSave, loading }: ManageWeightsModalProps) {
    const { t } = useLanguage();
    const [weights, setWeights] = useState<{ id: string; weight: number }[]>([]);

    const evaluableModules = modules.filter(m => m.evaluation);

    useEffect(() => {
        if (isOpen) {
            setWeights(evaluableModules.map(m => ({ id: m.id, weight: m.weight || 0 })));
        }
    }, [isOpen, modules]);

    const handleWeightChange = (id: string, value: number) => {
        setWeights(prev => prev.map(w => w.id === id ? { ...w, weight: value } : w));
    };

    const totalWeight = weights.reduce((sum, item) => sum + item.weight, 0);
    const isValid = totalWeight === 100;

    const getProgressColor = () => {
        if (totalWeight < 100) return "bg-yellow-500";
        if (totalWeight > 100) return "bg-red-500";
        return "bg-green-500";
    };

    const handleSave = async () => {
        if (!isValid) return;
        const success = await onSave(weights);
        if (success) onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={t.MODULE.MANAGE_WEIGHTS}>
            <div className="space-y-6">
                <div className="bg-background-card p-4 rounded-lg border border-background-border">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-gray-400">{t.MODULE.TOTAL_WEIGHT}</span>
                        <span className={`font-bold ${totalWeight === 100 ? 'text-green-500' : totalWeight > 100 ? 'text-red-500' : 'text-yellow-500'}`}>
                            {totalWeight}%
                        </span>
                    </div>
                    <div className="w-full bg-gray-700 h-3 rounded-full overflow-hidden">
                        <div
                            className={`h-full transition-all duration-300 ${getProgressColor()}`}
                            style={{ width: `${Math.min(totalWeight, 100)}%` }}
                        />
                    </div>
                    <p className="text-xs text-gray-500 mt-2 text-center">
                        {t.MODULE.WEIGHTS_INFO}
                    </p>
                </div>

                <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
                    {evaluableModules.length === 0 ? (
                        <p className="text-center text-gray-500 py-4">{t.MODULE.NO_EVALUATIONS}</p>
                    ) : (
                        evaluableModules.map(module => {
                            const currentWeight = weights.find(w => w.id === module.id)?.weight || 0;
                            return (
                                <div key={module.id} className="flex items-center gap-4 bg-black/20 p-3 rounded-lg border border-gray-800">
                                    <div className="flex-grow">
                                        <p className="text-sm font-medium text-white">{module.evaluation?.title || t.EVALUATION.TITLE}</p>
                                        <p className="text-xs text-gray-400">{t.MODULE.MODULE_PREFIX} {module.title}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="number"
                                            value={currentWeight}
                                            onChange={(e) => handleWeightChange(module.id, parseInt(e.target.value) || 0)}
                                            className="w-20 bg-background-input border border-background-border rounded p-2 text-right text-white focus:border-primary focus:outline-none"
                                            min="0"
                                            max="100"
                                        />
                                        <span className="text-gray-400">%</span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                <div className="flex justify-end gap-3 pt-4 border-t border-gray-700">
                    <Button variant="ghost" onClick={onClose}>{t.COMMON.CANCEL}</Button>
                    <Button
                        variant="primary"
                        onClick={handleSave}
                        isLoading={loading}
                        disabled={!isValid || evaluableModules.length === 0}
                    >
                        {t.COMMON.SAVE_CHANGES}
                    </Button>
                </div>
            </div>
        </Modal>
    );
}
