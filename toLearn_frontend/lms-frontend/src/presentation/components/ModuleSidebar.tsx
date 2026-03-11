import type { Module } from '@domain/models/Module';
import { AppIcons } from '@presentation/assets/icons/AppIcons';
import { useLanguage } from '@presentation/context/LanguageContext';
import { ChevronRight, CheckCircle, PlayCircle, Edit } from 'lucide-react';
import { useState } from 'react';

interface ModuleSidebarProps {
    modules: Module[];
    selectedModuleIndex: number;
    selectedLessonIndex: number;
    onModuleSelect: (index: number) => void;
    onLessonSelect: (index: number) => void;
    viewMode: 'lesson' | 'evaluation';
    onViewEvaluation: () => void;
    completedLessons?: string[];
    canEdit?: boolean;
    onEditEvaluation?: (moduleId: string, evaluationId: string) => void;
}

export function ModuleSidebar({
    modules,
    selectedModuleIndex,
    selectedLessonIndex,
    onModuleSelect,
    onLessonSelect,
    viewMode,
    onViewEvaluation,
    completedLessons = [],
    canEdit = false,
    onEditEvaluation
}: ModuleSidebarProps) {
    const { t } = useLanguage();
    const [expandedModules, setExpandedModules] = useState<Set<number>>(new Set([0]));

    const toggleModule = (index: number) => {
        const newExpanded = new Set(expandedModules);
        if (newExpanded.has(index)) {
            newExpanded.delete(index);
        } else {
            newExpanded.add(index);
        }
        setExpandedModules(newExpanded);
    };

    const handleModuleClick = (index: number) => {
        toggleModule(index);
        onModuleSelect(index);
    };

    return (
        <div className="w-80 flex-shrink-0">
            <div className="bg-background-card rounded-xl border border-background-border overflow-hidden sticky top-4 shadow-lg">
                <div className="p-4 bg-background-card/50 border-b border-background-border">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider flex items-center gap-2">
                        {AppIcons.FOLDER} {t.COURSE.CONTENT}
                    </h3>
                </div>

                <div className="divide-y divide-gray-800">
                    {modules.map((module, moduleIndex) => {
                        const isExpanded = expandedModules.has(moduleIndex);
                        const isSelectedModule = moduleIndex === selectedModuleIndex;

                        return (
                            <div key={module.id} className="bg-transparent">
                                {/* Module Header */}
                                <button
                                    onClick={() => handleModuleClick(moduleIndex)}
                                    className={`w-full text-left p-4 transition-colors flex items-center justify-between group ${isSelectedModule
                                        ? 'bg-primary/10'
                                        : 'hover:bg-gray-800/50'
                                        }`}
                                >
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className={`text-gray-400 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}>
                                            <ChevronRight size={14} />
                                        </div>
                                        <span className={`text-sm font-medium truncate ${isSelectedModule ? 'text-primary-light' : 'text-gray-200 group-hover:text-white'}`}>
                                            {module.title}
                                        </span>
                                    </div>
                                </button>

                                {/* Lessons List */}
                                <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                                    <div className="bg-black/20 pb-2">
                                        {module.lessons?.map((lesson, lessonIndex) => {
                                            const isSelected = isSelectedModule &&
                                                lessonIndex === selectedLessonIndex &&
                                                viewMode === 'lesson';

                                            const isCompleted = completedLessons.includes(lesson.id);

                                            return (
                                                <button
                                                    key={lesson.id}
                                                    onClick={() => {
                                                        onModuleSelect(moduleIndex);
                                                        onLessonSelect(lessonIndex);
                                                    }}
                                                    className={`w-full text-left py-2.5 px-4 pl-10 transition-colors flex items-center gap-3 text-sm relative ${isSelected
                                                        ? 'text-primary-light bg-primary/5 font-medium border-r-2 border-primary'
                                                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                                                        }`}
                                                >
                                                    <span className="flex-shrink-0">
                                                        {isCompleted ? (
                                                            <CheckCircle size={14} className="text-green-500" />
                                                        ) : isSelected ? (
                                                            <PlayCircle size={14} className="text-primary" />
                                                        ) : (
                                                            <div className="w-3.5 h-3.5 rounded-full border border-gray-600" />
                                                        )}
                                                    </span>
                                                    <span className="truncate">{lesson.title}</span>
                                                </button>
                                            );
                                        })}

                                        {/* Evaluation Button */}
                                        {module.evaluation && (
                                            <div className="relative">
                                                <button
                                                    onClick={() => {
                                                        onModuleSelect(moduleIndex);
                                                        onViewEvaluation();
                                                    }}
                                                    className={`w-full text-left py-2.5 px-4 pl-10 transition-colors flex items-center gap-3 text-sm relative ${isSelectedModule && viewMode === 'evaluation'
                                                        ? 'text-purple-400 bg-purple-500/10 font-medium border-r-2 border-purple-500'
                                                        : 'text-gray-400 hover:text-purple-300 hover:bg-white/5'
                                                        }`}
                                                >
                                                    {AppIcons.CLIPBOARD as any}
                                                    <span className="truncate">{module.evaluation.title || t.EVALUATION.TITLE}</span>
                                                </button>

                                                {canEdit && onEditEvaluation && (
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            onEditEvaluation(module.id, module.evaluation!.id);
                                                        }}
                                                        className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-white hover:bg-white/10 rounded transition-colors"
                                                        title={t.EVALUATION.EDIT_QUIZ}
                                                    >
                                                        <Edit size={14} />
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div >
    );
}
