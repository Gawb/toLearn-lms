import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class LessonProgressRepository {
  constructor(private prisma: PrismaService) {}

  async toggleProgress(studentId: string, lessonId: string) {
    const existing = await this.prisma.lessonProgress.findUnique({
      where: {
        studentId_lessonId: { studentId, lessonId },
      },
    });

    if (existing) {
      await this.prisma.lessonProgress.delete({
        where: { id: existing.id },
      });
      return { status: 'uncompleted' };
    } else {
      await this.prisma.lessonProgress.create({
        data: { studentId, lessonId },
      });
      return { status: 'completed' };
    }
  }

  async findCompletedLessons(studentId: string, courseId: string) {
    return this.prisma.lessonProgress.findMany({
      where: {
        studentId,
        lesson: {
          module: {
            courseId,
          },
        },
      },
      select: { lessonId: true },
    });
  }
}
