import {
  Injectable,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { EnrollmentsRepository } from './repositories/enrollments.repository';
import { CoursesRepository } from '../courses/repositories/courses.repository';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class EnrollmentsService {
  constructor(
    private readonly repository: EnrollmentsRepository,
    private readonly coursesRepository: CoursesRepository,
    private readonly prisma: PrismaService,
  ) {}

  async enroll(studentId: string, courseId: string) {
    // Verify course exists
    const course = await this.coursesRepository.findOne(courseId);
    if (!course) {
      throw new NotFoundException(`Curso con ID ${courseId} no encontrado`);
    }

    // Prevent self-enrollment (author cannot enroll in own course)
    if (course.authorId === studentId) {
      throw new ForbiddenException('No puedes inscribirte en tu propio curso');
    }

    const exists = await this.repository.checkEnrollment(studentId, courseId);
    if (exists) {
      throw new ConflictException('Ya estás inscrito en este curso');
    }
    return this.repository.enroll(studentId, courseId);
  }

  async checkEnrollment(studentId: string, courseId: string) {
    return this.repository.checkEnrollment(studentId, courseId);
  }

  async updateStatus(
    studentId: string,
    courseId: string,
    status: 'ACTIVE' | 'COMPLETED',
  ) {
    return this.repository.updateStatus(studentId, courseId, status);
  }

  async findMyCourses(studentId: string) {
    const enrollments = await this.repository.findStudentEnrollments(studentId);

    // Calculate grades for each enrollment
    return Promise.all(
      enrollments.map(async (enc) => {
        let currentGrade = 0;
        try {
          const gradeData = await this.getCourseGrade(enc.courseId, studentId);
          currentGrade = gradeData.currentGrade;
        } catch (e) {
          // If error or no evaluation, grade remains 0
        }

        return {
          ...enc,
          currentGrade,
        };
      }),
    );
  }

  async getCourseGrade(courseId: string, studentId: string) {
    // 1. Verify Enrollment
    const enrollment = await this.repository.checkEnrollment(
      studentId,
      courseId,
    );
    if (!enrollment) {
      throw new ForbiddenException('No estás inscrito en este curso');
    }

    // 2. Fetch Course Structure (Modules + Evaluations)
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        modules: {
          include: {
            evaluation: true,
          },
        },
      },
    });

    if (!course) throw new NotFoundException('Curso no encontrado');

    // 3. Filter modules that have evaluations
    const modulesWithEvaluations = course.modules.filter(
      (m) => m.evaluation !== null,
    );

    // If no evaluations, return 0 (or null? let's return 0 for simplicity)
    if (modulesWithEvaluations.length === 0) {
      return {
        currentGrade: 0,
        maxPossibleGrade: 100,
        details: [],
      };
    }

    // 4. Fetch Student Results for these evaluations
    const evaluationIds = modulesWithEvaluations.map((m) => m.evaluation!.id);
    const results = await this.prisma.evaluationResult.findMany({
      where: {
        studentId: studentId,
        evaluationId: { in: evaluationIds },
      },
    });

    // 5. Calculate Weighted Average
    let totalWeightedScore = 0;
    let totalWeight = 0;
    const details: {
      moduleId: string;
      moduleTitle: string;
      evaluationTitle: string;
      weight: number;
      score: number;
      maxScore: number;
      percentage: number;
      completed: boolean;
    }[] = [];

    for (const module of modulesWithEvaluations) {
      const evaluation = module.evaluation!;
      const result = results.find((r) => r.evaluationId === evaluation.id);

      const weight = module.weight || 0;
      let scorePercentage = 0;

      if (result) {
        // Calculate percentage for this specific evaluation
        if (result.maxScore > 0) {
          scorePercentage = (result.score / result.maxScore) * 100;
        }

        totalWeightedScore += scorePercentage * weight;
      }

      // Even if result is missing (score 0), we add the weight to totalWeight?
      // Assumption: Grade is based on completed work vs total potential work?
      // Or based on what has been done so far?
      // Usually "Current Grade" implies "of what has been graded" OR "of the entire course" (treating missing as 0).
      // Let's treat missing as 0 for "Course Grade" to encourage completion.
      totalWeight += weight;

      details.push({
        moduleId: module.id,
        moduleTitle: module.title,
        evaluationTitle: evaluation.title,
        weight: weight,
        score: result ? result.score : 0,
        maxScore: result ? result.maxScore : 0,
        percentage: scorePercentage,
        completed: !!result,
      });
    }

    // Avoid division by zero
    const finalGrade = totalWeight > 0 ? totalWeightedScore / totalWeight : 0;

    return {
      currentGrade: parseFloat(finalGrade.toFixed(2)),
      maxPossibleGrade: 100, // Percentage based
      details,
    };
  }
  async checkCourseCompletion(studentId: string, courseId: string) {
    // 1. Get Course Structure (Lessons + Evaluations)
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: {
        modules: {
          include: {
            lessons: { select: { id: true } },
            evaluation: { select: { id: true } },
          },
        },
      },
    });

    if (!course) return false;

    // 2. Count Total Requirements
    let totalLessons = 0;
    let totalEvaluations = 0;
    const evaluationIds: string[] = [];

    course.modules.forEach((m) => {
      totalLessons += m.lessons.length;
      if (m.evaluation) {
        totalEvaluations++;
        evaluationIds.push(m.evaluation.id);
      }
    });

    // 3. Check Progress
    // Lessons - Simple count might be enough if we trust the relation
    const completedLessonsCount = await this.prisma.lessonProgress.count({
      where: {
        studentId: studentId,
        lesson: {
          module: {
            courseId: courseId,
          },
        },
      },
    });

    // Evaluations
    let passedEvaluationsCount = 0;
    if (totalEvaluations > 0) {
      passedEvaluationsCount = await this.prisma.evaluationResult.count({
        where: {
          studentId: studentId,
          evaluationId: { in: evaluationIds },
          passed: true,
        },
      });
    }

    // 4. Determine Completion
    // Careful with 0 requirements (empty course). Let's assume empty course is complete? or not?
    // If totalLessons + totalEvaluations > 0
    // If 0 and 0, let's say it's complete to avoid stuck state.

    const isLessonsComplete = completedLessonsCount >= totalLessons;
    const isEvaluationsComplete = passedEvaluationsCount >= totalEvaluations;

    const isComplete = isLessonsComplete && isEvaluationsComplete;

    // 5. Update Status
    const enrollment = await this.repository.checkEnrollment(
      studentId,
      courseId,
    );
    if (!enrollment) return false;

    if (isComplete && enrollment.status !== 'COMPLETED') {
      await this.updateStatus(studentId, courseId, 'COMPLETED');
      return true;
    } else if (!isComplete && enrollment.status === 'COMPLETED') {
      // Revert if requirements added or progress lost
      await this.updateStatus(studentId, courseId, 'ACTIVE');
      return false;
    }

    return isComplete;
  }
}
