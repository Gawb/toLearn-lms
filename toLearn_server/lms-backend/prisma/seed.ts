import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding database...');

    // Password hashing
    const salt = await bcrypt.genSalt();
    const password = await bcrypt.hash('123456', salt); // Default password for everyone

    // 1. Create Users
    const admin = await prisma.user.upsert({
        where: { email: 'admin@system.com' },
        update: {},
        create: {
            email: 'admin@system.com',
            password,
            firstName: 'Admin',
            lastName: 'User',
            role: 'ADMIN',
        },
    });

    const teacher = await prisma.user.upsert({
        where: { email: 'teacher@school.com' },
        update: {},
        create: {
            email: 'teacher@school.com',
            password,
            firstName: 'Teacher',
            lastName: 'User',
            role: 'TEACHER',
        },
    });

    const student = await prisma.user.upsert({
        where: { email: 'student@school.com' },
        update: {},
        create: {
            email: 'student@school.com',
            password,
            firstName: 'Student',
            lastName: 'User',
            role: 'STUDENT',
        },
    });

    const reviewer = await prisma.user.upsert({
        where: { email: 'reviewer@school.com' },
        update: {},
        create: {
            email: 'reviewer@school.com',
            password,
            firstName: 'Reviewer',
            lastName: 'User',
            role: 'REVIEWER',
        },
    });

    console.log({ admin, teacher, student, reviewer });

    // 2. Create Courses
    // Draft
    await prisma.course.create({
        data: {
            title: 'Course in Draft',
            description: 'This is a draft course created by the teacher.',
            price: 0,
            status: 'DRAFT',
            authorId: teacher.id,
        },
    });

    // Pending Review
    const coursePending = await prisma.course.create({
        data: {
            title: 'Course Pending Review',
            description: 'This course is waiting for approval.',
            price: 19.99,
            status: 'PENDING_REVIEW',
            authorId: teacher.id,
        },
    });

    // Assign Reviewer
    await prisma.courseReviewer.create({
        data: {
            courseId: coursePending.id,
            userId: reviewer.id,
        },
    });
    console.log('Assigned Reviewer to Course Pending Review');

    // Published
    await prisma.course.create({
        data: {
            title: 'Published React Course',
            description: 'Learn React from scratch. Available for everyone.',
            price: 49.99,
            status: 'PUBLISHED',
            authorId: teacher.id,
        },
    });

    // Rejected
    await prisma.course.create({
        data: {
            title: 'Rejected Course',
            description: 'This course did not meet the guidelines.',
            price: 0,
            status: 'REJECTED',
            authorId: teacher.id,
        },
    });

    console.log('Seeding finished.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
