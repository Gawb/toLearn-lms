import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateCourseDto } from '../dto/create-course.dto';
import { UpdateCourseDto } from '../dto/update-course.dto';
import { Prisma, CourseStatus } from '@prisma/client';

@Injectable()
export class CoursesRepository {
  constructor(private prisma: PrismaService) { }

  async findAll(where: Prisma.CourseWhereInput = {}) {
    return this.prisma.course.findMany({
      where,
      select: {
        id: true,
        title: true,
        description: true,
        passingThreshold: true,
        price: true,
        status: true,
        authorId: true,
        createdAt: true,
        updatedAt: true,
        publishedAt: true,
        author: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
        // Removed enrollments to fix N+1 query issue
        // Frontend can fetch enrollment count separately if needed
        _count: {
          select: {
            enrollments: true,
            modules: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async getEnrollmentStats(courseIds: string[]) {
    return this.prisma.enrollment.groupBy({
      by: ['courseId', 'status'],
      where: { courseId: { in: courseIds } },
      _count: true,
    });
  }

  async updateStatus(id: string, status: CourseStatus) {
    const data: any = { status };
    if (status === 'PUBLISHED') {
      data.publishedAt = new Date();
    }
    return this.prisma.course.update({
      where: { id },
      data,
    });
  }

  async findOne(id: string) {
    return this.prisma.course.findUnique({
      where: { id },
      include: {
        author: { select: { firstName: true, lastName: true, email: true } },
        editors: { select: { userId: true } }, // optimizing
        modules: {
          include: {
            lessons: {
              orderBy: { title: 'asc' },
            },
            evaluation: {
              select: { id: true, title: true },
            },
          },
          orderBy: { order: 'asc' },
        },
      },
    });
  }

  async create(data: CreateCourseDto, userId: string) {
    return this.prisma.course.create({
      data: {
        ...data,
        authorId: userId,
      },
    });
  }

  async update(id: string, data: UpdateCourseDto) {
    return this.prisma.course.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    return this.prisma.course.delete({
      where: { id },
    });
  }

  async addReviewer(courseId: string, userId: string) {
    return this.prisma.courseReviewer.create({
      data: { courseId, userId },
    });
  }

  async removeReviewer(courseId: string, userId: string) {
    return this.prisma.courseReviewer.delete({
      where: {
        courseId_userId: { courseId, userId },
      },
    });
  }

  async getReviewers(courseId: string) {
    return this.prisma.courseReviewer.findMany({
      where: { courseId },
      include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });
  }

  async addEditor(courseId: string, userId: string) {
    return this.prisma.courseEditor.create({
      data: { courseId, userId },
    });
  }

  async removeEditor(courseId: string, userId: string) {
    return this.prisma.courseEditor.delete({
      where: {
        courseId_userId: { courseId, userId },
      },
    });
  }

  async getEditors(courseId: string) {
    return this.prisma.courseEditor.findMany({
      where: { courseId },
      include: { user: { select: { id: true, firstName: true, lastName: true, email: true } } },
    });
  }
}
