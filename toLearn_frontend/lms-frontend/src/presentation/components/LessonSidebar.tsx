import type { Lesson } from '@domain/models/Lesson';
import { AppIcons } from '@presentation/assets/icons/AppIcons';
import { useLanguage } from '@presentation/context/LanguageContext';

interface LessonSidebarProps {
    lessons: Lesson[];
    currentLessonIndex: number;
    onSelectLesson: (index: number) => void;
    isCompleted: (lessonId: string) => boolean;
}

export function LessonSidebar({ lessons, currentLessonIndex, onSelectLesson, isCompleted }: LessonSidebarProps) {
    const { t } = useLanguage();
    return (
        <div className="w-64 flex-shrink-0 hidden md:block">
            <div className="bg-gray-800 rounded-lg border border-gray-700 p-4 sticky top-4">
                <h3 className="text-sm font-bold text-gray-400 mb-3 uppercase">{t.LESSON.LESSONS_TITLE}</h3>
                <div className="space-y-2">
                    {lessons.map((lesson, index) => (
                        <button
                            key={lesson.id}
                            onClick={() => onSelectLesson(index)}
                            className={`w-full text-left p-3 rounded-lg transition flex items-center gap-2 ${index === currentLessonIndex
                                ? 'bg-blue-600 text-white'
                                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                }`}
                        >
                            <span className="flex-shrink-0">
                                {isCompleted(lesson.id) ? AppIcons.CHECK : index === currentLessonIndex ? AppIcons.PLAY : AppIcons.CIRCLE}
                            </span>
                            <span className="text-sm font-medium truncate">{lesson.title}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
