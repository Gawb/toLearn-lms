export interface Lesson {
    id: string;
    title: string;
    content: string;
    videoUrl?: string;
    courseId: string;
    resourceType?: string;
    moduleId?: string;
}