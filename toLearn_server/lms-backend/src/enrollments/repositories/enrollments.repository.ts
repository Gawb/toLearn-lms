import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class EnrollmentsRepository {
  constructor(private prisma: PrismaService) { }

  async enroll(studentId: string, courseId: string) {
    return this.prisma.enrollment.create({
      data: {
        studentId,
        courseId,
      },
    });
  }

  async checkEnrollment(studentId: string, courseId: string) {
    return this.prisma.enrollment.findUnique({
      where: {
        studentId_courseId: {
          studentId,
          courseId,
        },
      },
    });
  }

  async findStudentEnrollments(studentId: string) {
    return this.prisma.enrollment.findMany({
      where: {
        studentId,
      },
      include: {
        course: {
          include: {
            author: {
              select: { firstName: true, lastName: true, email: true },
            },
          },
        },
      },
    });
  }

  async updateStatus(
    studentId: string,
    courseId: string,
    status: 'ACTIVE' | 'COMPLETED',
  ) {
    return this.prisma.enrollment.update({
      where: {
        studentId_courseId: {
          studentId,
          courseId,
        },
      },
      data: { status },
    });
  }
}
