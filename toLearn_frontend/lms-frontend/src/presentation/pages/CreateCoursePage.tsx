import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useCourseViewModel } from '@presentation/hooks/useCourseViewModel';
import { useToast } from '@presentation/context/ToastContext';
import { Button } from '@presentation/components/ui/Button';
import { Input } from '@presentation/components/ui/Input';
import { Sparkles } from "lucide-react";
import { useLanguage } from '@presentation/context/LanguageContext';

export default function CreateCoursePage() {
    const { t } = useLanguage();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const navigate = useNavigate();
    const { createCourse, loading } = useCourseViewModel();
    const toast = useToast();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('access_token');

        if (!token) {
            toast.error(t.AUTH.UNAUTHORIZED);
            navigate('/login');
            return;
        }

        const success = await createCourse(title, description, token);

        if (success) {
            toast.success(t.COURSE.CREATE_SUCCESS_MSG);
            navigate('/');
        } else {
            toast.error(t.COURSE.ERROR_CREATE);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-background relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -z-10"></div>
            <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-[100px] -z-10"></div>

            <div className="bg-background-card/80 backdrop-blur-md p-10 rounded-2xl shadow-2xl w-full max-w-2xl border border-background-border animate-fade-in-up">
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 text-primary mb-6 shadow-lg shadow-primary/20">
                        <Sparkles size={40} />
                    </div>
                    <h2 className="text-4xl font-bold text-white mb-3">
                        {t.COURSE.CREATE_HERO_TITLE}
                    </h2>
                    <p className="text-gray-400 text-lg">
                        {t.COURSE.CREATE_HERO_DESC}
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-8">
                    <Input
                        label={t.COURSE.TITLE_LABEL}
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={t.COURSE.TITLE_PLACEHOLDER}
                        required
                        autoFocus
                        className="text-lg"
                    />

                    <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                            {t.COURSE.DESC_LABEL}
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="w-full bg-background-input border border-background-border rounded-xl p-4 text-white focus:outline-none focus:border-primary transition-colors h-32 resize-none text-base"
                            placeholder={t.COURSE.DESC_PLACEHOLDER_DETAILS}
                            required
                        />
                    </div>

                    <div className="flex gap-4 pt-4 border-t border-gray-700/50">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => navigate('/')}
                            className="flex-1 py-3 text-base"
                        >
                            {t.COMMON.CANCEL}
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            isLoading={loading}
                            className="flex-[2] py-3 text-base shadow-lg shadow-primary/20 hover:shadow-primary/40"
                        >
                            {loading ? t.COURSE.CREATING : t.COURSE.CREATE_BTN}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}