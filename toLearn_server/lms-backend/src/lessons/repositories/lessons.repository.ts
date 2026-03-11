import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateLessonDto } from '../dto/create-lesson.dto';

@Injectable()
export class LessonsRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateLessonDto) {
    return this.prisma.lesson.create({
      data,
    });
  }

  async findOne(id: string) {
    return this.prisma.lesson.findUnique({
      where: { id },
      include: { module: { include: { course: true } } },
    });
  }

  async findAllByCourse(courseId: string) {
    // Updated to search via module
    return this.prisma.lesson.findMany({
      where: {
        module: {
          courseId,
        },
      },
      include: { module: true },
    });
  }

  async update(id: string, data: Partial<CreateLessonDto>) {
    return this.prisma.lesson.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.lesson.delete({
      where: { id },
    });
  }

  async findCourseWithLessons(courseId: string) {
    return this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        modules: {
          include: {
            lessons: true,
          },
        },
      },
    });
  }
}
