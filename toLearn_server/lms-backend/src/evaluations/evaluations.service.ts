import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { CreateEvaluationDto } from './dto/create-evaluation.dto';
import { UpdateEvaluationDto } from './dto/update-evaluation.dto';
import { SubmitQuizDto } from './dto/submit-quiz.dto';
import { EvaluationsRepository } from './repositories/evaluations.repository';
import { ModulesService } from '../modules/modules.service';
import { CoursesRepository } from '../courses/repositories/courses.repository';
import { PrismaService } from '../database/prisma.service'; // Needed for transactions/EvaluationResult creation

import { EnrollmentsService } from '../enrollments/enrollments.service';
import { UsersService } from '../users/users.service';

@Injectable()
export class EvaluationsService {
  constructor(
    private readonly repository: EvaluationsRepository,
    private readonly modulesService: ModulesService,
    private readonly coursesRepository: CoursesRepository,
    private readonly prisma: PrismaService,
    private readonly enrollmentsService: EnrollmentsService,
    private readonly usersService: UsersService,
  ) {}

  async create(createEvaluationDto: CreateEvaluationDto, user: any) {
    // Validate Module ownership
    const module = await this.modulesService.findOne(
      createEvaluationDto.moduleId,
    );
    if (!module) throw new NotFoundException('Module not found');

    const course = await this.coursesRepository.findOne(module.courseId);
    if (!course)
      throw new NotFoundException('Course associated with module not found');

    if (user.role?.toLowerCase() !== 'admin' && course.authorId !== user.sub) {
      const isEditor = course.editors?.some((e: any) => e.userId === user.sub);
      if (!isEditor) {
        throw new ForbiddenException(
          'Not authorized to add evaluation to this course',
        );
      }
    }

    // Check if module already has evaluation
    const existing = await this.repository.findByModule(
      createEvaluationDto.moduleId,
    );
    if (existing) {
      throw new BadRequestException('Module already has an evaluation');
    }

    return this.repository.create(createEvaluationDto);
  }

  async findOne(id: string, user: any) {
    const evaluation = await this.repository.findOne(id);
    if (!evaluation)
      throw new NotFoundException(`Evaluation with ID ${id} not found`);

    const isPrivileged = await this.isPrivileged(
      evaluation.module.courseId,
      user,
    );

    if (!isPrivileged) {
      evaluation.questions.forEach((q) => {
        q.answers.forEach((a) => {
          delete (a as any).isCorrect;
        });
      });
    }

    return evaluation;
  }

  async update(
    id: string,
    updateEvaluationDto: UpdateEvaluationDto,
    user: any,
  ) {
    const evaluation = await this.repository.findOne(id);
    if (!evaluation)
      throw new NotFoundException(`Evaluation with ID ${id} not found`);

    const course = await this.coursesRepository.findOne(
      evaluation.module.courseId,
    );
    if (!course) throw new NotFoundException('Course not found');

    if (user.role?.toLowerCase() !== 'admin' && course.authorId !== user.sub) {
      const isEditor = course.editors?.some((e: any) => e.userId === user.sub);
      if (!isEditor) {
        throw new ForbiddenException(
          'Not authorized to update this evaluation',
        );
      }
    }

    return this.repository.update(id, updateEvaluationDto);
  }

  async remove(id: string, user: any) {
    const evaluation = await this.repository.findOne(id);
    if (!evaluation)
      throw new NotFoundException(`Evaluation with ID ${id} not found`);

    const course = await this.coursesRepository.findOne(
      evaluation.module.courseId,
    );
    if (!course) throw new NotFoundException('Course not found');

    if (user.role?.toLowerCase() !== 'admin' && course.authorId !== user.sub) {
      const isEditor = course.editors?.some((e: any) => e.userId === user.sub);
      if (!isEditor) {
        throw new ForbiddenException(
          'Not authorized to delete this evaluation',
        );
      }
    }

    return this.repository.remove(id);
  }

  async findByModule(moduleId: string, user: any) {
    const evaluation = await this.repository.findByModule(moduleId);
    if (!evaluation) return null;

    const module = await this.modulesService.findOne(moduleId);
    const isPrivileged = await this.isPrivileged(module.courseId, user);

    if (!isPrivileged) {
      evaluation.questions.forEach((q) => {
        q.answers.forEach((a) => {
          delete (a as any).isCorrect;
        });
      });
    }

    return evaluation;
  }

  private async isPrivileged(courseId: string, user: any): Promise<boolean> {
    if (user.role?.toLowerCase() === 'admin') return true;

    const course = await this.coursesRepository.findOne(courseId);
    if (!course) return false;

    if (course.authorId === user.sub) return true;
    if (course.editors?.some((e: any) => e.userId === user.sub)) return true;

    return false;
  }

  async submit(id: string, submitDto: SubmitQuizDto, userId: string) {
    // 1. Fetch Evaluation with correct answers
    const evaluation = await this.prisma.evaluation.findUnique({
      where: { id },
      include: {
        module: { select: { id: true, courseId: true } },
        questions: {
          include: { answers: true },
        },
      },
    });

    if (!evaluation) throw new NotFoundException('Evaluation not found');

    // 1.5 Check Prerequisites (All lessons in module must be completed)
    if (evaluation.module) {
      const module = await this.modulesService.findOne(evaluation.module.id);
      if (module && module.lessons && module.lessons.length > 0) {
        const lessonIds = module.lessons.map((l) => l.id);
        const completedCount = await this.prisma.lessonProgress.count({
          where: {
            studentId: userId,
            lessonId: { in: lessonIds },
          },
        });

        if (completedCount < lessonIds.length) {
          throw new ForbiddenException(
            'Debes completar todas las lecciones del módulo antes de rendir el examen.',
          );
        }
      }
    }

    // 2. Check existing result (Prevent multiple submissions? Or allow retries?)
    // Let's allow retries by deleting old result or checking unique constraint.
    // Constraint is @@unique([studentId, evaluationId]).
    // So we delete old one or update it. Replacing is simpler.
    const existingResult = await this.prisma.evaluationResult.findUnique({
      where: {
        studentId_evaluationId: {
          studentId: userId,
          evaluationId: id,
        },
      },
    });

    if (existingResult) {
      // Deduct points if the previous attempt was passed (reset state for this exam)
      if (existingResult.passed) {
        await this.usersService.updatePoints(userId, -existingResult.score);
      }

      // Delete old result to allow retake
      await this.prisma.evaluationResult.delete({
        where: { id: existingResult.id },
      });
    }

    // 3. Calculate Score
    let totalPoints = 0;
    let earnedPoints = 0;

    for (const question of evaluation.questions) {
      totalPoints += question.points;

      // Find student's answer for this question
      const studentAnswer = submitDto.answers.find(
        (a) => a.questionId === question.id,
      );
      if (!studentAnswer) continue; // No answer = 0 points

      // Verify if answer is correct
      const correctAnswer = question.answers.find(
        (a) => a.id === studentAnswer.answerId && a.isCorrect,
      );
      if (correctAnswer) {
        earnedPoints += question.points;
      }
    }

    // 4. Determine Pass/Fail (Threshold is percentage 0-100)
    // If maxScore is 0 (empty quiz), default to pass? Or fail.
    let percentage = 0;
    if (totalPoints > 0) {
      percentage = (earnedPoints / totalPoints) * 100;
    }

    const passed = percentage >= evaluation.passingThreshold;

    // 5. Save Result
    const result = await this.prisma.evaluationResult.create({
      data: {
        score: earnedPoints,
        maxScore: totalPoints,
        passed,
        studentId: userId,
        evaluationId: id,
      },
    });

    // 6. Award Points if passed
    if (passed) {
      await this.usersService.updatePoints(userId, earnedPoints);
    }

    // 7. Check Course Completion
    if (evaluation.module?.courseId) {
      await this.enrollmentsService.checkCourseCompletion(
        userId,
        evaluation.module.courseId,
      );
    }

    return result;
  }
}
