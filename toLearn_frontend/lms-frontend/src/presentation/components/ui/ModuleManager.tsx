import { useState } from 'react';
import { Modal } from '@presentation/components/ui/Modal';
import { Button } from '@presentation/components/ui/Button';
import { ConfirmDialog } from '@presentation/components/ui/ConfirmDialog';
import { Plus, Edit2, Trash2, FileQuestion } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@presentation/context/ToastContext';
import { useModuleViewModel } from '@presentation/hooks/useModuleViewModel';
import { useLessonManagementViewModel } from '@presentation/hooks/useLessonManagementViewModel';
import { useEvaluationManagementViewModel } from '@presentation/hooks/useEvaluationManagementViewModel';
import type { Module } from '@domain/models/Module';
import { ManageWeightsModal } from '@presentation/components/ManageWeightsModal';
import { ManageEvaluationModal } from '@presentation/components/ManageEvaluationModal';
import { AppIcons } from '@presentation/assets/icons/AppIcons';
import { useLanguage } from '@presentation/context/LanguageContext';

interface ModuleManagerProps {
    courseId: string;
    modules: Module[];
    onRefresh: () => void;
}

export function ModuleManager({ courseId, modules, onRefresh }: ModuleManagerProps) {
    const { t } = useLanguage();
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showWeightsModal, setShowWeightsModal] = useState(false);
    const [editingModule, setEditingModule] = useState<Module | null>(null);
    const [deletingModule, setDeletingModule] = useState<Module | null>(null);
    const [deletingLesson, setDeletingLesson] = useState<{ id: string, title: string } | null>(null);
    const [deletingEvaluation, setDeletingEvaluation] = useState<{ id: string, title: string } | null>(null);
    const [editingEvaluation, setEditingEvaluation] = useState<{ moduleId: string, evaluationId: string } | null>(null);
    const [title, setTitle] = useState('');
    const toast = useToast();
    const navigate = useNavigate();

    const { createModule, updateModule, deleteModule, updateWeights, loading } = useModuleViewModel(courseId);
    const { deleteLesson } = useLessonManagementViewModel();
    const { deleteEvaluation } = useEvaluationManagementViewModel();

    const handleCreate = async () => {
        if (!title.trim()) {
            toast.warning(t.MODULE.TITLE_REQUIRED);
            return;
        }

        const success = await createModule(title, modules.length + 1);

        if (success) {
            setTitle('');
            setShowCreateModal(false);
            onRefresh();
        }
    };

    const handleUpdate = async () => {
        if (!editingModule || !title.trim()) {
            toast.warning(t.MODULE.TITLE_REQUIRED);
            return;
        }

        const success = await updateModule(editingModule.id, title, editingModule.order);

        if (success) {
            setTitle('');
            setEditingModule(null);
            onRefresh();
        }
    };

    const handleDelete = async () => {
        if (!deletingModule) return;

        const success = await deleteModule(deletingModule.id);

        if (success) {
            setDeletingModule(null);
            onRefresh();
        }
    };

    const handleDeleteLesson = async () => {
        if (!deletingLesson) return;
        const success = await deleteLesson(deletingLesson.id);
        if (success) {
            setDeletingLesson(null);
            onRefresh();
        }
    };

    const handleDeleteEvaluation = async () => {
        if (!deletingEvaluation) return;
        const success = await deleteEvaluation(deletingEvaluation.id);
        if (success) {
            setDeletingEvaluation(null);
            onRefresh();
        }
    };

    const handleSaveWeights = async (weights: { id: string; weight: number }[]) => {
        const success = await updateWeights(weights);
        if (success) {
            onRefresh();
            return true;
        }
        return false;
    };

    const openEditModal = (module: Module) => {
        setEditingModule(module);
        setTitle(module.title);
    };

    const hasEvaluations = modules.some(m => m.evaluation);

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">{t.MODULE.COURSE_MODULES}</h3>
                <div className="flex gap-2">
                    {hasEvaluations && (
                        <Button
                            variant="outline"
                            icon={AppIcons.SCALE}
                            onClick={() => setShowWeightsModal(true)}
                            className="text-yellow-500 border-yellow-500 hover:bg-yellow-500/10"
                        >
                            {t.MODULE.WEIGHTS}
                        </Button>
                    )}
                    <Button
                        variant="primary"
                        icon={<Plus size={18} />}
                        onClick={() => setShowCreateModal(true)}
                    >
                        {t.MODULE.NEW_MODULE}
                    </Button>
                </div>
            </div>

            <div className="space-y-2">
                {modules.length === 0 ? (
                    <div className="text-center py-8 text-gray-400">
                        {t.MODULE.EMPTY_STATE}
                    </div>
                ) : (
                    modules.map((module) => (
                        <div
                            key={module.id}
                            className="bg-background-card/80 backdrop-blur-sm border border-background-border rounded-lg p-4 hover:border-primary transition group"
                        >
                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h4 className="font-semibold text-white">{module.title}</h4>
                                    <p className="text-sm text-gray-400">{t.MODULE.ORDER} {module.order}</p>
                                </div>
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        icon={<Edit2 size={16} />}
                                        onClick={() => openEditModal(module)}
                                    >
                                        {t.COMMON.EDIT}
                                    </Button>
                                    <Button
                                        variant="danger"
                                        icon={<Trash2 size={16} />}
                                        onClick={() => setDeletingModule(module)}
                                    >
                                        {t.COMMON.DELETE}
                                    </Button>
                                </div>
                            </div>

                            {/* Lessons List */}
                            <div className="pl-4 border-l-2 border-gray-700 space-y-2">
                                {module.lessons && module.lessons.length > 0 ? (
                                    module.lessons.map((lesson) => (
                                        <div key={lesson.id} className="flex items-center justify-between bg-black/20 p-2 rounded hover:bg-black/40 transition">
                                            <span className="text-sm text-gray-300 flex items-center gap-2">
                                                <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                                                {lesson.title}
                                            </span>
                                            <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                <button
                                                    onClick={() => navigate(`/courses/${courseId}/lessons/${lesson.id}/edit`)}
                                                    className="text-xs text-blue-400 hover:text-blue-300"
                                                >
                                                    {t.COMMON.EDIT}
                                                </button>
                                                <button
                                                    onClick={() => setDeletingLesson({ id: lesson.id, title: lesson.title })}
                                                    className="text-xs text-red-400 hover:text-red-300"
                                                >
                                                    {t.COMMON.DELETE}
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-xs text-gray-500 italic">{t.MODULE.NO_LESSONS_HERE}</p>
                                )}

                                {module.evaluation && (
                                    <div className="flex items-center justify-between bg-primary/10 border border-primary/30 p-2 rounded hover:bg-primary/20 transition group mt-2">
                                        <span className="text-sm text-primary-light flex items-center gap-2 font-medium">
                                            <FileQuestion size={16} />
                                            {module.evaluation.title} ({t.EVALUATION.TITLE})
                                        </span>
                                        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                            <button
                                                onClick={() => setEditingEvaluation({ moduleId: module.id, evaluationId: module.evaluation!.id })}
                                                className="text-xs text-blue-400 hover:text-blue-300"
                                            >
                                                {t.COMMON.EDIT}
                                            </button>
                                            <button
                                                onClick={() => setDeletingEvaluation({ id: module.evaluation!.id, title: module.evaluation!.title })}
                                                className="text-xs text-red-400 hover:text-red-300"
                                            >
                                                {t.COMMON.DELETE}
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="flex gap-2 mt-3">
                                    <button
                                        onClick={() => navigate(`/courses/${courseId}/new-lesson?moduleId=${module.id}`)}
                                        className="text-xs border border-primary text-primary hover:bg-primary hover:text-white px-2 py-1 rounded transition flex items-center gap-1"
                                    >
                                        <Plus size={12} /> Lección
                                    </button>
                                    {!module.evaluation && (
                                        <button
                                            onClick={() => navigate(`/courses/${courseId}/modules/${module.id}/new-evaluation`)}
                                            className="text-xs border border-yellow-500 text-yellow-500 hover:bg-yellow-500 hover:text-white px-2 py-1 rounded transition flex items-center gap-1"
                                        >
                                            <Plus size={12} /> {t.EVALUATION.TITLE}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Create Modal */}
            <Modal
                isOpen={showCreateModal}
                onClose={() => {
                    setShowCreateModal(false);
                    setTitle('');
                }}
                title={t.MODULE.NEW_MODULE}
                footer={
                    <>
                        <Button variant="outline" onClick={() => setShowCreateModal(false)}>
                            {t.COMMON.CANCEL}
                        </Button>
                        <Button variant="primary" onClick={handleCreate} isLoading={loading}>
                            {t.COMMON.CREATE}
                        </Button>
                    </>
                }
            >
                <div className="space-y-4">
                    <div>
                        <label htmlFor="createModuleTitle" className="block text-sm font-medium text-gray-400 mb-2">
                            {t.MODULE.MODULE_TITLE_LABEL}
                        </label>
                        <input
                            id="createModuleTitle"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-background-input border border-background-border rounded-lg p-3 text-white focus:outline-none focus:border-primary transition-colors"
                            placeholder={t.MODULE.MODULE_PLACEHOLDER}
                            autoFocus
                        />
                    </div>
                </div>
            </Modal>

            {/* Manage Weights Modal */}
            <ManageWeightsModal
                isOpen={showWeightsModal}
                onClose={() => setShowWeightsModal(false)}
                modules={modules}
                onSave={handleSaveWeights}
                loading={loading}
            />

            {/* Edit Modal */}
            <Modal
                isOpen={!!editingModule}
                onClose={() => {
                    setEditingModule(null);
                    setTitle('');
                }}
                title={t.MODULE.EDIT_TITLE}
                footer={
                    <>
                        <Button variant="outline" onClick={() => setEditingModule(null)}>
                            {t.COMMON.CANCEL}
                        </Button>
                        <Button variant="primary" onClick={handleUpdate} isLoading={loading}>
                            {t.COMMON.SAVE}
                        </Button>
                    </>
                }
            >
                <div className="space-y-4">
                    <div>
                        <label htmlFor="editModuleTitle" className="block text-sm font-medium text-gray-400 mb-2">
                            {t.MODULE.MODULE_TITLE_LABEL}
                        </label>
                        <input
                            id="editModuleTitle"
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            className="w-full bg-background-input border border-background-border rounded-lg p-3 text-white focus:outline-none focus:border-primary transition-colors"
                            autoFocus
                        />
                    </div>
                </div>
            </Modal>

            {/* Delete Confirmation */}
            <ConfirmDialog
                isOpen={!!deletingModule}
                onClose={() => setDeletingModule(null)}
                onConfirm={handleDelete}
                title={t.MODULE.DELETE_TITLE}
                message={t.MODULE.DELETE_CONFIRM.replace('{title}', deletingModule?.title || '')}
                variant="danger"
                confirmText={t.COMMON.DELETE}
            />

            <ConfirmDialog
                isOpen={!!deletingLesson}
                onClose={() => setDeletingLesson(null)}
                onConfirm={handleDeleteLesson}
                title={t.LESSON.DELETE_CONFIRM_TITLE}
                message={t.LESSON.DELETE_CONFIRM_MSG.replace('{title}', deletingLesson?.title || '')}
                variant="danger"
                confirmText={t.COMMON.DELETE}
            />

            <ConfirmDialog
                isOpen={!!deletingEvaluation}
                onClose={() => setDeletingEvaluation(null)}
                onConfirm={handleDeleteEvaluation}
                title={t.EVALUATION.DELETE_CONFIRM_TITLE}
                message={t.EVALUATION.DELETE_CONFIRM_MSG.replace('{title}', deletingEvaluation?.title || '')}
                variant="danger"
                confirmText={t.COMMON.DELETE}
            />

            {/* Edit Evaluation Modal */}
            {editingEvaluation && (
                <ManageEvaluationModal
                    isOpen={true}
                    onClose={() => setEditingEvaluation(null)}
                    moduleId={editingEvaluation.moduleId}
                    existingEvaluationId={editingEvaluation.evaluationId}
                    onSuccess={() => {
                        onRefresh();
                        setEditingEvaluation(null);
                    }}
                />
            )}
        </div>
    );
}
