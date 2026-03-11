export interface LessonProgressRepository {
    toggleProgress(lessonId: string, token: string): Promise<boolean>;
    getCompletedLessons(courseId: string, token: string): Promise<string[]>;
}