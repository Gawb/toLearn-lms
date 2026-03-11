
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
    console.log('Starting migration: Assigning lessons to default modules...');

    // 1. Fetch all courses
    // Note: We avoid 'include: { lessons: true }' because the relation might be removed from the updated schema types
    const courses = await prisma.course.findMany({
        include: {
            modules: true,
        },
    });

    console.log(`Found ${courses.length} courses.`);

    for (const course of courses) {
        console.log(`Processing course: ${course.title} (${course.id})`);

        // Fetch lessons for this course manually
        const courseLessons = await prisma.lesson.findMany({
            where: { courseId: course.id },
        });

        let defaultModule = course.modules[0];

        // 2. Create default module if none exists
        if (!defaultModule) {
            console.log(`  - No modules found. Creating default module...`);
            defaultModule = await prisma.module.create({
                data: {
                    title: 'Módulo 1: Contenido General',
                    courseId: course.id,
                    // weight: 100, // Using default
                    // order: 1, // Using default
                },
            });
            console.log(`  - Created module: ${defaultModule.title} (${defaultModule.id})`);
        } else {
            console.log(`  - Found existing module: ${defaultModule.title} (${defaultModule.id})`);
        }

        // 3. Move lessons to the default module
        const lessonsToUpdate = courseLessons.filter((lesson) => !lesson.moduleId);

        if (lessonsToUpdate.length > 0) {
            console.log(`  - Found ${lessonsToUpdate.length} lessons to migrate.`);
            for (const lesson of lessonsToUpdate) {
                await prisma.lesson.update({
                    where: { id: lesson.id },
                    data: { moduleId: defaultModule.id },
                });
                console.log(`    - Migrated lesson: ${lesson.title}`);
            }
        } else {
            console.log(`  - No lessons need migration for this course.`);
        }
    }

    console.log('Migration completed successfully.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
