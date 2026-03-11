import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { CoursesRepository } from './repositories/courses.repository';
import { CreateCourseDto } from './dto/create-course.dto';
import { UpdateCourseDto } from './dto/update-course.dto';
import { AuthenticatedUser } from '../common/interfaces/jwt.interface';
import { normalizeRole } from '../common/enums/user-role.enum';

@Injectable()
export class CoursesService {
  constructor(private readonly repository: CoursesRepository) { }

  async findAll(user?: AuthenticatedUser) {
    let courses;
    if (!user) {
      courses = await this.repository.findAll({ status: 'PUBLISHED' });
    } else {
      const role = normalizeRole(user.role);
      if (role === 'admin') {
        courses = await this.repository.findAll({});
      } else if (role === 'reviewer') {
        courses = await this.repository.findAll({
          reviewers: { some: { userId: user.sub } },
          status: 'PENDING_REVIEW',
        });
      } else if (role === 'teacher') {
        courses = await this.repository.findAll({
          OR: [
            { status: 'PUBLISHED' },
            { authorId: user.sub },
            { editors: { some: { userId: user.sub } } },
          ],
        });
      } else {
        courses = await this.repository.findAll({ status: 'PUBLISHED' });
      }
    }

    if (!courses.length) return [];

    const stats = await this.repository.getEnrollmentStats(courses.map(c => c.id));
    const statsMap = new Map<string, { total: number, active: number, completed: number }>();

    for (const stat of stats) {
      if (!statsMap.has(stat.courseId)) {
        statsMap.set(stat.courseId, { total: 0, active: 0, completed: 0 });
      }
      const courseStats = statsMap.get(stat.courseId)!;
      courseStats.total += stat._count;
      if (stat.status === 'ACTIVE') courseStats.active += stat._count;
      if (stat.status === 'COMPLETED') courseStats.completed += stat._count;
    }

    // Map stats
    return courses.map((course) => {
      const courseStats = statsMap.get(course.id) || { total: 0, active: 0, completed: 0 };
      const { _count, ...rest } = course;
      return {
        ...rest,
        enrollmentStats: courseStats,
      };
    });
  }

  async changeStatus(
    id: string,
    status: 'DRAFT' | 'PENDING_REVIEW' | 'PUBLISHED' | 'REJECTED',
  ) {
    const course = await this.findOne(id);
    return this.repository.updateStatus(id, status);
  }

  async findOne(id: string) {
    const course = await this.repository.findOne(id);
    if (!course)
      throw new NotFoundException(`Curso con ID ${id} no encontrado`);
    return course;
  }

  create(createCourseDto: CreateCourseDto, userId: string) {
    return this.repository.create(createCourseDto, userId);
  }

  async update(id: string, updateCourseDto: UpdateCourseDto, user: AuthenticatedUser) {
    const course = await this.findOne(id);

    if (normalizeRole(user.role) !== 'admin' && course.authorId !== user.sub) {
      const isEditor = course.editors?.some((e) => e.userId === user.sub);
      if (!isEditor) {
        throw new ForbiddenException(
          'No tienes permiso para editar este curso',
        );
      }
    }

    return this.repository.update(id, updateCourseDto);
  }

  async remove(id: string, user: AuthenticatedUser) {
    const course = await this.findOne(id);

    if (normalizeRole(user.role) !== 'admin' && course.authorId !== user.sub) {
      throw new ForbiddenException(
        'No tienes permiso para eliminar este curso',
      );
    }

    return this.repository.remove(id);
  }

  async assignReviewer(courseId: string, userId: string) {
    // Optionally check if user exists and is a reviewer?
    // For now assume valid IDs.
    return this.repository.addReviewer(courseId, userId);
  }

  async removeReviewer(courseId: string, userId: string) {
    return this.repository.removeReviewer(courseId, userId);
  }

  async getReviewers(courseId: string) {
    return this.repository.getReviewers(courseId);
  }

  async addEditor(courseId: string, userId: string) {
    return this.repository.addEditor(courseId, userId);
  }

  async removeEditor(courseId: string, userId: string) {
    return this.repository.removeEditor(courseId, userId);
  }

  async getEditors(courseId: string) {
    return this.repository.getEditors(courseId);
  }
}
