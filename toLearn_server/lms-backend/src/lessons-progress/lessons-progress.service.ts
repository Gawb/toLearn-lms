import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { LessonProgressRepository } from './repositories/lesson-progress.repository';
import { EnrollmentsRepository } from '../enrollments/repositories/enrollments.repository';
import { LessonsRepository } from '../lessons/repositories/lessons.repository';
import { EnrollmentsService } from '../enrollments/enrollments.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class LessonProgressService {
  constructor(
    private readonly repository: LessonProgressRepository,
    private readonly enrollmentsRepository: EnrollmentsRepository,
    private readonly enrollmentsService: EnrollmentsService, // Injected Service
    private readonly lessonsRepository: LessonsRepository,
    private readonly usersService: UsersService, // Injected Service
  ) {}

  async toggle(studentId: string, lessonId: string) {
    // Get lesson to find its course
    const lesson = await this.lessonsRepository.findOne(lessonId);
    if (!lesson) {
      throw new NotFoundException(`Lección con ID ${lessonId} no encontrada`);
    }

    // Verify user is enrolled in the course
    const course = lesson.module?.course;
    if (!course) {
      throw new NotFoundException('Curso no encontrado para esta lección');
    }

    const isAuthor = course.authorId === studentId;
    if (isAuthor) {
      throw new ForbiddenException(
        'No puedes marcar progreso en tu propio curso. ¡Ya sabes el contenido!',
      );
    }

    const enrollment = await this.enrollmentsRepository.checkEnrollment(
      studentId,
      course.id,
    );
    if (!enrollment) {
      throw new ForbiddenException(
        'Debes estar inscrito en el curso para marcar progreso',
      );
    }

    // Toggle Progress
    const result = await this.repository.toggleProgress(studentId, lessonId);

    // Points Logic
    const POINTS_PER_LESSON = 10;
    const POINTS_COURSE_COMPLETION = 50;

    if (result.status === 'completed') {
      // Award points for lesson
      await this.usersService.updatePoints(studentId, POINTS_PER_LESSON);

      // Check for Course Completion
      const isNowComplete = await this.enrollmentsService.checkCourseCompletion(
        studentId,
        course.id,
      );

      // If it became completed (and wasn't before according to our snapshot 'enrollment'), award points
      if (isNowComplete && enrollment.status !== 'COMPLETED') {
        await this.usersService.updatePoints(
          studentId,
          POINTS_COURSE_COMPLETION,
        );
      }
    } else {
      // Remove points for lesson
      await this.usersService.updatePoints(studentId, -POINTS_PER_LESSON);

      // Re-check completion (will revert status to ACTIVE if needed)
      const isNowComplete = await this.enrollmentsService.checkCourseCompletion(
        studentId,
        course.id,
      );

      // If it was completed before, and now isn't, remove course points
      if (!isNowComplete && enrollment.status === 'COMPLETED') {
        await this.usersService.updatePoints(
          studentId,
          -POINTS_COURSE_COMPLETION,
        );
      }
    }

    return result;
  }

  async getCourseProgress(studentId: string, courseId: string) {
    const completed = await this.repository.findCompletedLessons(
      studentId,
      courseId,
    );
    return completed.map((p) => p.lessonId);
  }
}
