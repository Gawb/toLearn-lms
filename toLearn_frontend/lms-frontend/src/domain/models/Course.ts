import type { Module } from "@domain/models/Module";

export interface Course {
    id: string;
    title: string;
    description: string;
    authorId: string;
    author?: {
        firstName: string;
        lastName: string;
    };
    price: number;
    passingThreshold?: number;
    status?: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED';
    publishedAt?: Date | string;
    editors?: { userId: string }[];
    modules?: Module[];
    _count?: {
        enrollments: number;
    };
    enrollmentStats?: {
        total: number;
        active: number;
        completed: number;
    };
}