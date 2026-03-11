import { useState, useEffect } from "react";
import { useLanguage } from '@presentation/context/LanguageContext';
import { AppIcons } from "@presentation/assets/icons/AppIcons";
import { Input } from "@presentation/components/ui/Input";
import { Textarea } from "@presentation/components/ui/Textarea";
import { Button } from "@presentation/components/ui/Button";

interface CourseFormProps {
    initialValues?: {
        title: string;
        description: string;
        passingThreshold?: number;
    };
    onSubmit: (title: string, description: string, passingThreshold: number) => Promise<void>;
    onCancel: () => void;
    isLoading?: boolean;
    submitText?: string;
    titleText?: string;
}

export function CourseForm({
    initialValues,
    onSubmit,
    onCancel,
    isLoading = false,
    submitText,
    titleText
}: CourseFormProps) {
    const { t } = useLanguage();
    const finalSubmitText = submitText || t.COURSE.CREATE_BTN;
    const finalTitleText = titleText || t.COURSE.NEW_COURSE_TITLE;
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [passingThreshold, setPassingThreshold] = useState(60);

    useEffect(() => {
        if (initialValues) {
            setTitle(initialValues.title);
            setDescription(initialValues.description);
            if (initialValues.passingThreshold !== undefined) setPassingThreshold(initialValues.passingThreshold);
        }
    }, [initialValues]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await onSubmit(title, description, passingThreshold);
    };

    return (
        <div className="bg-background-card p-8 rounded-xl shadow-2xl w-full max-w-lg border border-background-border">
            <h2 className="text-3xl font-bold text-center mb-6 text-primary flex items-center justify-center gap-2">
                {finalTitleText} {AppIcons.GRADUATION}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="flex gap-4">
                    <div className="w-1/2">
                        <Input
                            label={t.COURSE.TITLE_LABEL}
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder={t.COURSE.TITLE_PLACEHOLDER}
                            required
                        />
                    </div>
                    <div className="w-1/2">
                        <Input
                            label="Porcentaje de Aprobación (%)"
                            type="number"
                            min="0"
                            max="100"
                            value={passingThreshold}
                            onChange={(e) => setPassingThreshold(Number(e.target.value))}
                            placeholder="Ej: 60"
                        />
                    </div>
                </div>

                <Textarea
                    label={t.COURSE.DESC_LABEL}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={t.COURSE.DESC_PLACEHOLDER}
                    className="h-32"
                    required
                />

                <div className="flex gap-4">
                    <Button
                        type="button"
                        variant="ghost"
                        onClick={onCancel}
                        className="bg-gray-600 hover:bg-gray-500 w-1/3"
                    >
                        {t.COMMON.CANCEL}
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        className="w-2/3 bg-green-600 hover:bg-green-700"
                        isLoading={isLoading}
                    >
                        {finalSubmitText}
                    </Button>
                </div>
            </form>
        </div>
    );
}
