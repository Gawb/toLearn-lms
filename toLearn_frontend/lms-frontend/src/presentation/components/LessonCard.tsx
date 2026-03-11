import { getEmbedUrl } from "@presentation/utils/videoUtils";
import type { Lesson } from "@domain/models/Lesson";
import { Lock } from "lucide-react";
import { useLanguage } from '@presentation/context/LanguageContext';

interface LessonCardProps {
    lesson: Lesson;
    isCompleted: boolean;
    onToggle: () => void;
    isLocked?: boolean;
}

export function LessonCard({ lesson, isCompleted, onToggle, isLocked = false }: LessonCardProps) {
    const { t } = useLanguage();
    // If videoUrl is present, check if it is embeddable (YouTube, Vimeo, Drive)
    const embedUrl = lesson.videoUrl ? getEmbedUrl(lesson.videoUrl) : null;

    // Check if it's likely a document to adjust aspect ratio
    const isDocument = lesson.resourceType === 'pdf' || (lesson.videoUrl && (lesson.videoUrl.includes('drive.google.com') || lesson.videoUrl.includes('docs.google.com')));

    return (
        <div className={`p-6 rounded-lg border transition-all group relative ${isCompleted
            ? "bg-gray-800 border-green-500/50"
            : "bg-gray-800 border-gray-700 hover:border-blue-500"
            }`}>

            {/* HEADER DE LA TARJETA CON EL CHECKBOX */}
            <div className="flex justify-between items-start mb-4">
                <h3 className={`text-xl font-bold mb-2 ${isCompleted ? "text-green-400" : "text-blue-400 group-hover:text-blue-300"}`}>
                    {lesson.title}
                </h3>

                {/* BOTÓN TOGGLE - Solo visible si NO está bloqueado */}
                {!isLocked && (
                    <button
                        onClick={onToggle}
                        className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-colors ${isCompleted
                            ? "bg-green-500 border-green-500 text-white"
                            : "border-gray-500 hover:border-blue-400 text-transparent"
                            }`}
                        title={isCompleted ? t.LESSON.MARK_AS_UNVIEWED : t.LESSON.MARK_AS_VIEWED}
                    >
                        ✓
                    </button>
                )}
            </div>

            {/* Descripción siempre visible */}
            <p className="text-gray-300 mb-4 whitespace-pre-line">{lesson.content}</p>

            {/* CONTENIDO MULTIMEDIA - Bloqueado o Visible */}
            {isLocked ? (
                <div className="flex flex-col items-center justify-center py-16 bg-black/40 backdrop-blur-sm rounded-xl border border-gray-700/50 border-dashed mt-6 group-hover:border-primary/30 transition-colors">
                    <div className="bg-gray-800/80 p-5 rounded-full mb-4 shadow-lg">
                        <Lock className="w-8 h-8 text-gray-400" />
                    </div>
                    <h4 className="text-xl font-bold text-gray-200 mb-2">{t.LESSON.EXCLUSIVE_CONTENT}</h4>
                    <p className="text-sm text-gray-500 max-w-md text-center px-4">
                        {t.LESSON.SUBSCRIBE_TO_UNLOCK}
                    </p>
                </div>
            ) : (
                <>
                    {embedUrl ? (
                        <div className={`relative w-full rounded-xl overflow-hidden shadow-2xl mt-6 bg-black ring-1 ring-gray-700/50 ${isDocument ? 'h-[70vh]' : 'aspect-video'}`}>
                            <iframe
                                src={embedUrl}
                                title={lesson.title}
                                className="absolute top-0 left-0 w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                            ></iframe>
                        </div>
                    ) : lesson.videoUrl ? (
                        <div className="mt-6 p-6 bg-black/20 rounded-xl border border-gray-700/50 flex flex-col items-center text-center">
                            <h4 className="text-lg font-medium text-gray-300 mb-3">{t.LESSON.EXTERNAL_MATERIAL}</h4>
                            <a
                                href={lesson.videoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-2 bg-primary hover:bg-primary-dark text-white px-6 py-3 rounded-lg font-semibold transition-all shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5"
                            >
                                <span>{t.LESSON.VIEW_SOURCE}</span>
                                <span>🔗</span>
                            </a>
                        </div>
                    ) : (
                        <div className="mt-6 p-8 bg-gray-800/30 rounded-xl border border-gray-700/30 text-center text-gray-500 italic">
                            {t.LESSON.NO_CONTENT}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}