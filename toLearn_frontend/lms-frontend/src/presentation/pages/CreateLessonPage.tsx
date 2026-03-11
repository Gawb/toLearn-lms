import { useState, useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useCreateLessonViewModel } from '@presentation/hooks/useCreateLessonViewModel';
import { useModuleViewModel } from '@presentation/hooks/useModuleViewModel';
import { Button } from '@presentation/components/ui/Button';
import { AppIcons } from '@presentation/assets/icons/AppIcons';
import { Input } from '@presentation/components/ui/Input';
import { useToast } from '@presentation/context/ToastContext';
import { AlertTriangle, FileText, Video, FileType, Eye } from 'lucide-react';
import { LessonCard } from '@presentation/components/LessonCard';
import type { Lesson } from '@domain/models/Lesson';

import { useLanguage } from '@presentation/context/LanguageContext';

type ResourceType = 'video' | 'pdf' | 'document';


export default function CreateLessonPage() {
    const { t } = useLanguage();
    const { courseId } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    // Get moduleId from URL only initially
    const preselectedModuleId = searchParams.get('moduleId') || '';

    const [title, setTitle] = useState('');
    const [content, setContent] = useState('');
    const [videoUrl, setVideoUrl] = useState('');
    const [moduleId, setModuleId] = useState(preselectedModuleId);
    const [resourceType, setResourceType] = useState<ResourceType>('video');
    const toast = useToast();

    const { modules } = useModuleViewModel(courseId);
    const { createLesson, loading, error } = useCreateLessonViewModel();

    useEffect(() => {
        const id = searchParams.get('moduleId');
        if (id) {
            setModuleId(id);
        }
    }, [searchParams]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('access_token');

        if (!moduleId) {
            toast.error(t.LESSON.SELECT_MODULE_ERROR);
            return;
        }

        if (resourceType === 'video' && !videoUrl.trim()) {
            toast.warning(t.LESSON.VIDEO_URL_ERROR);
            return;
        }

        if (resourceType === 'pdf' && !videoUrl.trim()) {
            toast.warning(t.LESSON.PDF_URL_ERROR);
            return;
        }

        let backendResourceType: string | undefined;
        if (resourceType === 'video') backendResourceType = 'VIDEO';
        else if (resourceType === 'pdf') backendResourceType = 'PDF';
        else if (resourceType === 'document') backendResourceType = undefined;

        const success = await createLesson({
            title,
            content,
            videoUrl: videoUrl || undefined,
            courseId: courseId!,
            moduleId,
            resourceType: backendResourceType
        }, token!);

        if (success) {
            toast.success(t.LESSON.CREATED_SUCCESS);
            navigate(`/courses/${courseId}`);
        } else if (error) {
            toast.error(error);
        }
    };

    const dummyLesson: Lesson = {
        id: 'preview',
        title: title || t.LESSON.TITLE_LABEL,
        content: content || t.LESSON.CONTENT_PLACEHOLDER,
        videoUrl: videoUrl,
        resourceType: resourceType === 'video' ? 'video' : resourceType === 'pdf' ? 'pdf' : undefined,
        moduleId: moduleId,
        courseId: courseId!
    };

    if (modules.length === 0) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="bg-background-card/80 backdrop-blur-sm p-8 rounded-xl border border-yellow-500/30 max-w-md text-center">
                    <AlertTriangle className="text-yellow-500 mx-auto mb-4" size={48} />
                    <h2 className="text-2xl font-bold text-yellow-400 mb-3">{t.MODULE.NO_AVAILABLE}</h2>
                    <p className="text-gray-400 mb-6">
                        {t.MODULE.MODULE_REQ_DESC}
                    </p>
                    <Button variant="primary" onClick={() => navigate(`/courses/${courseId}/edit`)}>
                        {t.COURSE.EDIT_COURSE}
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-[1600px] mx-auto h-[calc(100vh-3rem)]">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-full">

                    {/* LEFT: EDITOR */}
                    <div className="flex flex-col h-full bg-background-card/80 backdrop-blur-md rounded-2xl border border-background-border shadow-xl overflow-hidden">
                        <div className="p-6 border-b border-background-border flex justify-between items-center">
                            <h2 className="text-2xl font-bold text-white flex items-center gap-3">
                                {AppIcons.EDIT} {t.LESSON.EDITOR_TITLE}
                            </h2>
                            <Button variant="ghost" onClick={() => navigate(`/courses/${courseId}`)} className="text-sm">
                                {t.COMMON.CANCEL}
                            </Button>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-gray-700 hover:scrollbar-thumb-gray-600">
                            <form id="lesson-form" onSubmit={handleSubmit} className="space-y-8">

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-3">{t.LESSON.SELECT_MODULE_LABEL}</label>
                                    <select
                                        value={moduleId}
                                        onChange={(e) => setModuleId(e.target.value)}
                                        className="w-full bg-background-input border border-background-border rounded-xl p-4 text-white focus:outline-none focus:border-primary transition-colors cursor-pointer hover:border-gray-500"
                                        required
                                    >
                                        <option value="">{t.LESSON.SELECT_MODULE_PLACEHOLDER}</option>
                                        {modules.map((module) => (
                                            <option key={module.id} value={module.id}>{module.title}</option>
                                        ))}
                                    </select>
                                </div>

                                <Input
                                    label={t.LESSON.TITLE_LABEL}
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder={t.LESSON.TITLE_PLACEHOLDER}
                                    required
                                />

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-3">{t.LESSON.CONTENT_TYPE}</label>
                                    <div className="grid grid-cols-3 gap-4">
                                        {[
                                            { id: 'video', icon: Video, label: t.LESSON.TYPES.VIDEO, desc: t.LESSON.CONTENT_DESC.VIDEO },
                                            { id: 'pdf', icon: FileText, label: t.LESSON.TYPES.PDF, desc: t.LESSON.CONTENT_DESC.PDF },
                                            { id: 'document', icon: FileType, label: t.LESSON.TYPES.TEXT, desc: t.LESSON.CONTENT_DESC.TEXT }
                                        ].map((type) => (
                                            <button
                                                key={type.id}
                                                type="button"
                                                onClick={() => {
                                                    setResourceType(type.id as ResourceType);
                                                    setVideoUrl('');
                                                }}
                                                className={`p-4 rounded-xl border-2 transition-all flex flex-col items-center gap-3 text-center ${resourceType === type.id
                                                    ? 'border-primary bg-primary/10 text-primary shadow-lg shadow-primary/10 scale-105'
                                                    : 'border-background-border text-gray-400 hover:border-gray-600 hover:bg-white/5'
                                                    }`}
                                            >
                                                <type.icon size={28} />
                                                <div>
                                                    <div className="font-bold text-sm">{type.label}</div>
                                                    <div className="text-xs opacity-70">{type.desc}</div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {resourceType !== 'document' && (
                                    <div className="animate-fade-in">
                                        <Input
                                            label={`${t.LESSON.URL_LABEL} ${resourceType === 'video' ? t.LESSON.TYPES.VIDEO : t.LESSON.TYPES.PDF}`}
                                            type="url"
                                            value={videoUrl}
                                            onChange={(e) => setVideoUrl(e.target.value)}
                                            placeholder={resourceType === 'video' ? 'https://youtube.com/...' : 'https://drive.google.com/...'}
                                            required
                                        />
                                    </div>
                                )}

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">{t.LESSON.DESC_LABEL}</label>
                                    <textarea
                                        value={content}
                                        onChange={(e) => setContent(e.target.value)}
                                        className="w-full bg-background-input border border-background-border rounded-xl p-4 text-white focus:outline-none focus:border-primary transition-colors h-40 resize-none font-mono text-sm leading-relaxed"
                                        placeholder={t.LESSON.DESC_PLACEHOLDER}
                                        required={resourceType === 'document'}
                                    />
                                </div>
                            </form>
                        </div>

                        <div className="p-6 border-t border-background-border text-right bg-background-card">
                            <Button
                                type="submit"
                                form="lesson-form"
                                variant="primary"
                                isLoading={loading}
                                className="px-8 py-3 text-base shadow-lg shadow-primary/20 hover:shadow-primary/40"
                            >
                                {t.LESSON.SAVE_BTN}
                            </Button>
                        </div>
                    </div>

                    {/* RIGHT: PREVIEW */}
                    <div className="flex flex-col h-full bg-black/20 rounded-2xl border border-gray-800/50 overflow-hidden relative">
                        <div className="absolute top-4 right-4 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-primary border border-primary/30 flex items-center gap-2 z-10">
                            <Eye size={12} /> {t.LESSON.PREVIEW}
                        </div>
                        <div className="flex-1 overflow-y-auto p-8 flex items-center justify-center">
                            <div className="w-full max-w-xl">
                                <LessonCard
                                    lesson={dummyLesson}
                                    isCompleted={false}
                                    onToggle={() => { }}
                                    isLocked={false}
                                />
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}