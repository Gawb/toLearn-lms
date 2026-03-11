import { useState, useEffect } from "react";
import { useLanguage } from '@presentation/context/LanguageContext';
import { AppIcons } from "@presentation/assets/icons/AppIcons";
import { Input } from "@presentation/components/ui/Input";
import { Textarea } from "@presentation/components/ui/Textarea";
import { Select } from "@presentation/components/ui/Select";
import { Button } from "@presentation/components/ui/Button";
import type { Module } from '@domain/models/Module';

interface LessonFormProps {
    initialValues?: {
        title: string;
        content: string;
        videoUrl: string;
        resourceType: string;
        moduleId?: string | null;
    };
    onSubmit: (data: { title: string; content: string; videoUrl: string; resourceType: string; moduleId?: string }) => Promise<void>;
    onCancel: () => void;
    isLoading?: boolean;
    submitText?: string;
    titleText?: string;
    error?: string | null;
    modules?: Module[];
}

export function LessonForm({
    initialValues,
    onSubmit,
    onCancel,
    isLoading = false,
    submitText,
    titleText,
    error,
    modules
}: LessonFormProps) {
    const { t } = useLanguage();
    const finalSubmitText = submitText || t.LESSON.CREATE_BTN;
    const finalTitleText = titleText || t.LESSON.NEW_LESSON_TITLE;
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [videoUrl, setVideoUrl] = useState("");
    const [resourceType, setResourceType] = useState("VIDEO");

    const [moduleId, setModuleId] = useState<string>("");

    useEffect(() => {
        if (initialValues) {
            setTitle(initialValues.title);
            setContent(initialValues.content);
            setVideoUrl(initialValues.videoUrl);
            setResourceType(initialValues.resourceType || "VIDEO");
            setModuleId(initialValues.moduleId || "");
        }
    }, [initialValues]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onSubmit({
            title,
            content,
            videoUrl,
            resourceType,
            moduleId: moduleId ? moduleId : undefined
        });
    };

    const resourceOptions = [
        { value: "VIDEO", label: t.LESSON.RESOURCE_VIDEO },
        { value: "PDF", label: t.LESSON.RESOURCE_PDF },
        { value: "GOOGLE_DOC", label: t.LESSON.RESOURCE_DOC }
    ];

    const moduleOptions = modules ? [
        { value: "", label: t.LESSON.NO_MODULE },
        ...modules.map(m => ({ value: m.id, label: m.title }))
    ] : [];

    const getPlaceholder = () => {
        switch (resourceType) {
            case 'VIDEO': return t.LESSON.LINK_PLACEHOLDER_VIDEO;
            case 'PDF': return t.LESSON.LINK_PLACEHOLDER_PDF;
            default: return t.LESSON.LINK_PLACEHOLDER_DOC;
        }
    };

    return (
        <div className="bg-background-card p-8 rounded-xl shadow-2xl w-full max-w-2xl border border-background-border">
            <h2 className="text-3xl font-bold text-primary mb-6 text-center flex items-center justify-center gap-2">
                {finalTitleText} {AppIcons.CLAP}
            </h2>

            {error && <div className="bg-danger text-white p-3 rounded mb-4 text-center">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-6">
                <Input
                    label={t.LESSON.TITLE_LABEL}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder={t.LESSON.TITLE_PLACEHOLDER}
                    required
                />

                {modules && modules.length > 0 && (
                    <Select
                        label={t.LESSON.MODULE_LABEL}
                        value={moduleId}
                        onChange={(e) => setModuleId(e.target.value)}
                        options={moduleOptions}
                    />
                )}

                <Textarea
                    label={t.LESSON.CONTENT_LABEL}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder={t.LESSON.CONTENT_PLACEHOLDER}
                    className="h-32"
                    required
                />

                <Select
                    label={t.LESSON.RESOURCE_TYPE_LABEL}
                    value={resourceType}
                    onChange={(e) => setResourceType(e.target.value)}
                    options={resourceOptions}
                />

                <Input
                    label={t.LESSON.LINK_LABEL}
                    type="url"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    placeholder={getPlaceholder()}
                />

                <div className="flex gap-4">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onCancel}
                        className="w-1/3 bg-gray-600 hover:bg-gray-500"
                    >
                        {t.COMMON.CANCEL}
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        isLoading={isLoading}
                        className="w-2/3"
                    >
                        {finalSubmitText}
                    </Button>
                </div>
            </form>
        </div>
    );
}
