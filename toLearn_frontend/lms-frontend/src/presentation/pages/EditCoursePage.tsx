import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useCourseDetailsViewModel } from '@presentation/hooks/useCourseDetailsViewModel';
import { useToast } from '@presentation/context/ToastContext';
import { Button } from '@presentation/components/ui/Button';
import { ModuleManager } from '@presentation/components/ui/ModuleManager';
import { AppIcons } from '@presentation/assets/icons/AppIcons';
import { useLanguage } from '@presentation/context/LanguageContext';
import { Input } from '@presentation/components/ui/Input';
import { Settings, Layers, ArrowLeft } from 'lucide-react';

type Tab = 'content' | 'settings';

export default function EditCoursePage() {
    const { t } = useLanguage();
    const { id } = useParams();
    const navigate = useNavigate();
    const { course, loading: loadingCourse, refresh } = useCourseDetailsViewModel(id);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [passingThreshold, setPassingThreshold] = useState(70);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<Tab>('content');
    const toast = useToast();

    // Initialize form when course loads
    useEffect(() => {
        if (course) {
            setTitle(course.title);
            setDescription(course.description);
            setPassingThreshold(course.passingThreshold || 70);
        }
    }, [course]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const token = localStorage.getItem('access_token');

        if (!token) {
            toast.error(t.AUTH.UNAUTHORIZED || "No autorizado");
            navigate('/login');
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3000'}/courses/${id}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    title,
                    description,
                    passingThreshold
                })
            });

            if (response.ok) {
                toast.success(t.COURSE.SETTINGS_UPDATED);
            } else {
                toast.error(t.COURSE.UPDATE_ERROR);
            }
        } catch (error) {
            toast.error(t.COURSE.CONNECTION_ERROR);
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loadingCourse) return <div className="text-white text-center mt-10">{t.COMMON.LOADING}</div>;
    if (!course) return <div className="text-white text-center mt-10">{t.COURSE.NOT_FOUND}</div>;

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-6xl mx-auto space-y-6">
                {/* Header */}
                <div className="flex items-center justify-between pb-6 border-b border-gray-800">
                    <div className="flex items-center gap-4">
                        <Button
                            variant="ghost"
                            onClick={() => navigate(`/courses/${id}`)}
                            className="text-gray-400 hover:text-white"
                        >
                            <ArrowLeft size={20} />
                        </Button>
                        <div>
                            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                                <span className="opacity-50 font-normal">{t.COURSE.EDITING_PREFIX}</span> {course.title}
                            </h1>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <div className="bg-gray-800 rounded-lg p-1 flex gap-1">

                            <button
                                onClick={() => setActiveTab('content')}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'content'
                                    ? 'bg-primary text-white shadow-lg'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <Layers size={16} /> {t.COURSE.TAB_CONTENT}
                            </button>
                            <button
                                onClick={() => setActiveTab('settings')}
                                className={`px-4 py-2 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'settings'
                                    ? 'bg-primary text-white shadow-lg'
                                    : 'text-gray-400 hover:text-white hover:bg-white/5'
                                    }`}
                            >
                                <Settings size={16} /> {t.COURSE.TAB_SETTINGS}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Content Tab */}
                {activeTab === 'content' && (
                    <div className="bg-background-card/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-background-border animate-fade-in-up">
                        <ModuleManager
                            courseId={id || ""}
                            modules={course.modules || []}
                            onRefresh={refresh}
                        />
                    </div>
                )}

                {/* Settings Tab */}
                {activeTab === 'settings' && (
                    <div className="max-w-2xl mx-auto animate-fade-in">
                        <div className="bg-background-card/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-background-border">
                            <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                                {AppIcons.EDIT} {t.COURSE.DETAILS_TITLE}
                            </h2>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <Input
                                    label={t.COURSE.TITLE_LABEL}
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    required
                                />

                                <div>
                                    <label className="block text-sm font-medium text-gray-400 mb-2">
                                        {t.COURSE.DESC_LABEL}
                                    </label>
                                    <textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        className="w-full bg-background-input border border-background-border rounded-xl p-4 text-white focus:outline-none focus:border-primary transition-colors h-32 resize-none"
                                        required
                                    />
                                </div>

                                <Input
                                    label={t.COURSE.PASSING_THRESHOLD}
                                    type="number"
                                    value={passingThreshold}
                                    onChange={(e) => setPassingThreshold(Number(e.target.value))}
                                    min="0"
                                    max="100"
                                    required
                                />

                                <div className="pt-6 border-t border-gray-700/50 flex justify-end">
                                    <Button
                                        type="submit"
                                        variant="primary"
                                        isLoading={loading}
                                        className="px-8 shadow-lg shadow-primary/20"
                                    >
                                        {t.COMMON.SAVE_CHANGES}
                                    </Button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
}
