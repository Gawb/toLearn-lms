import { useState, useEffect } from "react";
import { AppIcons } from "@presentation/assets/icons/AppIcons";
import { Button } from "@presentation/components/ui/Button";
import { Input } from "@presentation/components/ui/Input";
import { Trash2, Plus, CheckCircle, Circle, Calculator, Eye } from "lucide-react";
import type { Evaluation } from '@domain/models/Evaluation';
import { useToast } from '@presentation/context/ToastContext';
import { useLanguage } from '@presentation/context/LanguageContext';

interface EvaluationFormProps {
    initialValues?: Partial<Evaluation>;
    onSubmit: (data: any) => Promise<void>;
    onCancel: () => void;
    isLoading?: boolean;
}

interface TempAnswer {
    id: string;
    content: string;
    isCorrect: boolean;
}

interface TempQuestion {
    id: string;
    content: string;
    points: number;
    answers: TempAnswer[];
}

export function EvaluationForm({ initialValues, onSubmit, onCancel, isLoading }: EvaluationFormProps) {
    const { t } = useLanguage();
    const [title, setTitle] = useState("");
    const [passingThreshold, setPassingThreshold] = useState(70);
    const [questions, setQuestions] = useState<TempQuestion[]>([]);
    const toast = useToast();

    useEffect(() => {
        if (initialValues) {
            setTitle(initialValues.title || "");
            setPassingThreshold(initialValues.passingThreshold || 70);
            if (initialValues.questions) {
                setQuestions(initialValues.questions.map(q => ({
                    id: q.id,
                    content: q.content,
                    points: q.points || 1, // Default to 1 if not present
                    answers: q.answers ? q.answers.map(a => ({
                        id: a.id,
                        content: a.content,
                        isCorrect: a.isCorrect || false
                    })) : []
                })));
            }
        }
    }, [initialValues]);

    // Calculate total score dynamically
    const totalScore = questions.reduce((sum, q) => sum + (q.points || 0), 0);

    const addQuestion = () => {
        const newQuestion: TempQuestion = {
            id: `temp-q-${Date.now()}`,
            content: "",
            points: 10, // Default 10 points
            answers: []
        };
        setQuestions([...questions, newQuestion]);
    };

    const removeQuestion = (idx: number) => {
        const newQuestions = [...questions];
        newQuestions.splice(idx, 1);
        setQuestions(newQuestions);
    };

    const updateQuestion = (idx: number, field: keyof TempQuestion, value: any) => {
        const newQuestions = [...questions];
        // @ts-ignore
        newQuestions[idx][field] = value;
        setQuestions(newQuestions);
    };

    const addAnswer = (qIdx: number) => {
        const newAnswer: TempAnswer = {
            id: `temp-a-${Date.now()}`,
            content: "",
            isCorrect: false
        };
        const newQuestions = [...questions];
        newQuestions[qIdx].answers.push(newAnswer);
        setQuestions(newQuestions);
    };

    const removeAnswer = (qIdx: number, aIdx: number) => {
        const newQuestions = [...questions];
        newQuestions[qIdx].answers.splice(aIdx, 1);
        setQuestions(newQuestions);
    };

    const updateAnswer = (qIdx: number, aIdx: number, field: keyof TempAnswer, value: any) => {
        const newQuestions = [...questions];
        // @ts-ignore
        newQuestions[qIdx].answers[aIdx][field] = value;

        // If setting correct, uncheck others (Radio behavior per question)
        if (field === 'isCorrect' && value === true) {
            newQuestions[qIdx].answers.forEach((a, i) => {
                if (i !== aIdx) a.isCorrect = false;
            });
        }

        setQuestions(newQuestions);
    };



    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Validation: Check if every question has at least one correct answer
        for (let i = 0; i < questions.length; i++) {
            const q = questions[i];
            const hasCorrectAnswer = q.answers.some(a => a.isCorrect);

            if (!hasCorrectAnswer) {
                toast.error(t.EVALUATION.MUST_HAVE_CORRECT.replace('{question}', q.content || `${t.EVALUATION.QUESTION_LABEL_PREFIX} ${i + 1}`));
                return;
            }
        }

        const payload = {
            title,
            passingThreshold,
            questions: questions.map(q => ({
                content: q.content,
                points: q.points,
                answers: q.answers.map(a => ({
                    content: a.content,
                    isCorrect: a.isCorrect
                }))
            }))
        };

        await onSubmit(payload);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 h-[calc(100vh-12rem)]">
            {/* LEFT: EDITOR */}
            <form onSubmit={handleSubmit} className="flex flex-col h-full bg-black/20 rounded-2xl border border-gray-800 overflow-hidden shadow-xl">
                {/* Header */}
                <div className="p-6 bg-background-card/80 backdrop-blur-md border-b border-white/5 flex items-center justify-between sticky top-0 z-20">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center text-primary shadow-inner">
                            <SettingsIcon />
                        </div>
                        <div>
                            <h2 className="text-xl font-bold text-white leading-tight">{t.EVALUATION.CREATE_TITLE}</h2>
                            <p className="text-sm text-gray-400">{t.EVALUATION.CREATE_DESC}</p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar relative">
                    {/* Basic Info */}
                    <div className="space-y-6">
                        <h3 className="text-sm uppercase text-gray-500 font-bold tracking-wider flex items-center gap-2">
                            <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                            {t.EVALUATION.SETTINGS}
                        </h3>
                        <Input
                            label={t.EVALUATION.TITLE_LABEL}
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder={t.EVALUATION.TITLE_PLACEHOLDER}
                            required
                        />
                        <div>
                            <div className="flex justify-between items-center mb-2">
                                <label htmlFor="passingThreshold" className="text-sm font-medium text-gray-400">{t.EVALUATION.THRESHOLD_LABEL}</label>
                                <span className={`text-sm font-bold ${passingThreshold >= 80 ? 'text-green-400' : 'text-yellow-400'}`}>
                                    {passingThreshold}%
                                </span>
                            </div>
                            <input
                                id="passingThreshold"
                                type="range"
                                min="50"
                                max="100"
                                step="5"
                                value={passingThreshold}
                                onChange={(e) => setPassingThreshold(parseInt(e.target.value))}
                                className="w-full accent-primary h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                            />
                        </div>
                    </div>

                    {/* Questions Editor */}
                    <div className="space-y-6">
                        <div className="flex justify-between items-center sticky top-0 bg-background-card/80 z-10 py-3 backdrop-blur-md border-b border-white/5 mb-2">
                            <h3 className="text-lg font-bold text-white flex items-center gap-2">
                                <span className="bg-primary/20 text-primary px-2 py-0.5 rounded-lg text-sm">{questions.length}</span> {t.EVALUATION.QUESTIONS}
                            </h3>
                            <Button type="button" onClick={addQuestion} variant="outline" icon={AppIcons.ADD} className="text-xs h-9 px-4 rounded-xl border-white/10 hover:bg-white/5">
                                {t.EVALUATION.NEW_QUESTION}
                            </Button>
                        </div>

                        {
                            questions.map((q, qIdx) => (
                                <div key={q.id} className="bg-white/5 p-6 rounded-2xl border border-white/10 hover:border-white/20 transition-all group relative shadow-sm">
                                    <button
                                        type="button"
                                        onClick={() => removeQuestion(qIdx)}
                                        className="absolute top-4 right-4 text-gray-500 hover:text-red-400 transition"
                                        title={t.EVALUATION.DELETE_QUESTION}
                                    >
                                        <Trash2 size={16} />
                                    </button>

                                    <div className="space-y-4">
                                        <div className="flex gap-4 pr-8">
                                            <div className="flex-grow">
                                                <Input
                                                    label={`${t.EVALUATION.QUESTION_LABEL_PREFIX} ${qIdx + 1}`}
                                                    value={q.content}
                                                    onChange={(e) => updateQuestion(qIdx, 'content', e.target.value)}
                                                    placeholder={t.EVALUATION.QUESTION_PLACEHOLDER}
                                                    required
                                                    className="bg-black/20 border-transparent focus:bg-black/40"
                                                />
                                            </div>
                                            <div className="w-24">
                                                <Input
                                                    label={t.EVALUATION.POINTS}
                                                    type="number"
                                                    value={q.points}
                                                    onChange={(e) => updateQuestion(qIdx, 'points', parseInt(e.target.value) || 0)}
                                                    min="1"
                                                    required
                                                    className="bg-black/20 border-transparent text-center font-mono text-yellow-500 font-bold"
                                                />
                                            </div>
                                        </div>

                                        {/* Answers */}
                                        <div className="bg-black/30 rounded-xl p-4 space-y-3 border border-white/5">
                                            <div className="text-xs uppercase text-gray-500 font-bold tracking-wider mb-2 flex justify-between">
                                                <span>{t.EVALUATION.ANSWER_OPTIONS}</span>
                                            </div>
                                            {q.answers.map((a, aIdx) => (
                                                <div key={a.id} className={`flex items-center gap-3 p-3 rounded-xl transition-all shadow-sm ${a.isCorrect ? 'bg-green-500/10 border border-green-500/30' : 'bg-white/5 border border-white/10 hover:border-white/20'}`}>
                                                    <button
                                                        type="button"
                                                        onClick={() => updateAnswer(qIdx, aIdx, 'isCorrect', !a.isCorrect)}
                                                        className={`flex-shrink-0 transition-all transform hover:scale-110 ${a.isCorrect ? 'text-green-500' : 'text-gray-500 hover:text-gray-300'}`}
                                                    >
                                                        {a.isCorrect ? <CheckCircle size={22} className="fill-current drop-shadow-[0_0_8px_rgba(34,197,94,0.4)]" /> : <Circle size={22} />}
                                                    </button>

                                                    <input
                                                        value={a.content}
                                                        onChange={(e) => updateAnswer(qIdx, aIdx, 'content', e.target.value)}
                                                        placeholder={`${t.EVALUATION.OPTION_PREFIX} ${aIdx + 1}`}
                                                        aria-label={`${t.EVALUATION.OPTION_PREFIX} ${aIdx + 1}`}
                                                        required
                                                        className="flex-grow bg-transparent border-none text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-0"
                                                    />

                                                    <button
                                                        type="button"
                                                        onClick={() => removeAnswer(qIdx, aIdx)}
                                                        className="text-gray-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity p-1 bg-black/20 rounded-md hover:bg-red-500/10"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                            <button
                                                type="button"
                                                onClick={() => addAnswer(qIdx)}
                                                className="w-full py-3 text-xs text-center text-gray-400 hover:text-primary transition-all flex items-center justify-center gap-2 border border-dashed border-white/10 hover:border-primary/50 rounded-xl bg-white/5 hover:bg-primary/5"
                                            >
                                                <Plus size={14} /> {t.EVALUATION.ADD_OPTION}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                    </div>
                </div>

                <div className="p-4 bg-background-card border-t border-background-border flex justify-between items-center z-20">
                    <Button type="button" variant="ghost" onClick={onCancel}>
                        {t.COMMON.CANCEL}
                    </Button>
                    <div className="flex items-center gap-4">
                        <div className="text-sm text-right px-4">
                            <span className="block text-gray-400 text-xs">{t.EVALUATION.TOTAL_SCORE}</span>
                            <span className="text-xl font-black text-white">{totalScore} pts</span>
                        </div>
                        <Button type="submit" variant="primary" isLoading={isLoading} className="shadow-lg shadow-primary/20 hover:shadow-primary/40 px-8">
                            {t.EVALUATION.SAVE_EXAM}
                        </Button>
                    </div>
                </div>
            </form >

            {/* RIGHT: LIVE PREVIEW */}
            < div className="hidden lg:flex flex-col h-full bg-black/40 rounded-2xl border border-gray-800 overflow-hidden relative" >
                <div className="absolute top-4 right-4 bg-black/60 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-primary border border-primary/30 flex items-center gap-2 z-10">
                    <Eye size={12} /> {t.EVALUATION.STUDENT_PREVIEW}
                </div>

                <div className="flex-1 overflow-y-auto p-8 relative">
                    {/* Simulated Student View */}
                    <div className="max-w-2xl mx-auto space-y-8 pointer-events-none opacity-90 select-none">
                        <div className="text-center mb-8">
                            <h1 className="text-3xl font-bold text-white mb-2">{title || t.EVALUATION.NO_TITLE}</h1>
                            <p className="text-gray-400">{t.EVALUATION.EXAM_CONTAINS} {questions.length} {t.EVALUATION.QUESTIONS.toLowerCase()}.</p>
                            <div className="inline-flex items-center gap-2 mt-4 px-4 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-sm font-medium">
                                <Calculator size={14} /> {t.EVALUATION.TOTAL_SCORE}: {totalScore}
                            </div>
                        </div>

                        {questions.map((q, i) => (
                            <div key={q.id} className="bg-background-card border border-gray-800 rounded-xl p-6 shadow-lg">
                                <div className="flex justify-between items-start mb-4">
                                    <h3 className="text-lg font-medium text-white flex gap-3">
                                        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-800 flex items-center justify-center text-sm font-bold text-gray-400 border border-gray-700">
                                            {i + 1}
                                        </span>
                                        {q.content || t.EVALUATION.EMPTY_QUESTION}
                                    </h3>
                                    <span className="text-xs font-mono font-bold text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded">
                                        {q.points} pts
                                    </span>
                                </div>

                                <div className="space-y-3 pl-11">
                                    {q.answers.map((a) => (
                                        <div key={a.id} className={`p-4 rounded-lg border-2 transition-all flex items-center gap-3 ${a.isCorrect ? 'border-primary/50 bg-primary/5' : 'border-gray-800 bg-gray-900/50'}`}>
                                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${a.isCorrect ? 'border-primary' : 'border-gray-600'}`}>
                                                {a.isCorrect && <div className="w-2.5 h-2.5 rounded-full bg-primary" />}
                                            </div>
                                            <span className={a.isCorrect ? 'text-primary-light font-medium' : 'text-gray-400'}>
                                                {a.content || t.EVALUATION.EMPTY_OPTION}
                                            </span>
                                            {a.isCorrect && <span className="ml-auto text-xs text-primary font-bold px-2 py-1 bg-primary/10 rounded">{t.EVALUATION.CORRECT_LABEL}</span>}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}

                        {questions.length === 0 && (
                            <div className="text-center py-20 text-gray-500 border-2 border-dashed border-gray-800 rounded-xl">
                                {t.EVALUATION.START_ADDING}
                            </div>
                        )}
                    </div>
                </div>
            </div >
        </div >
    );
}

const SettingsIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.1a2 2 0 0 1-1-1.72v-.51a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"></path>
        <circle cx="12" cy="12" r="3"></circle>
    </svg>
);
