import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { CreateQuestionDto } from './dto/create-question.dto';
import { UpdateQuestionDto } from './dto/update-question.dto';
import { QuestionsRepository } from './repositories/questions.repository';
import { EvaluationsRepository } from './repositories/evaluations.repository';
import { CoursesRepository } from '../courses/repositories/courses.repository';

@Injectable()
export class QuestionsService {
  constructor(
    private readonly repository: QuestionsRepository,
    private readonly evaluationsRepository: EvaluationsRepository,
    private readonly coursesRepository: CoursesRepository,
  ) {}

  async create(createQuestionDto: CreateQuestionDto, user: any) {
    const evaluation = await this.evaluationsRepository.findOne(
      createQuestionDto.evaluationId,
    );
    if (!evaluation) throw new NotFoundException('Evaluation not found');

    // Check ownership via module -> course
    const course = await this.coursesRepository.findOne(
      evaluation.module.courseId,
    );
    if (!course) throw new NotFoundException('Course not found');

    if (user.role?.toLowerCase() !== 'admin' && course.authorId !== user.sub) {
      const isEditor = course.editors?.some((e: any) => e.userId === user.sub);
      if (!isEditor) {
        throw new ForbiddenException(
          'Not authorized to add question to this evaluation',
        );
      }
    }

    return this.repository.create(createQuestionDto);
  }

  async update(id: string, updateQuestionDto: UpdateQuestionDto, user: any) {
    const question = await this.repository.findOne(id);
    if (!question) throw new NotFoundException('Question not found');

    // Check ownership
    const evaluation = await this.evaluationsRepository.findOne(
      question.evaluationId,
    );
    if (!evaluation) throw new NotFoundException('Evaluation not found');

    const course = await this.coursesRepository.findOne(
      evaluation.module.courseId,
    );
    if (!course) throw new NotFoundException('Course not found');

    if (user.role?.toLowerCase() !== 'admin' && course.authorId !== user.sub) {
      const isEditor = course.editors?.some((e: any) => e.userId === user.sub);
      if (!isEditor) {
        throw new ForbiddenException('Not authorized to update this question');
      }
    }

    return this.repository.update(id, updateQuestionDto);
  }

  async remove(id: string, user: any) {
    const question = await this.repository.findOne(id);
    if (!question) throw new NotFoundException('Question not found');

    // Ownership check
    const evaluation = await this.evaluationsRepository.findOne(
      question.evaluationId,
    );
    if (!evaluation) throw new NotFoundException('Evaluation not found');

    const course = await this.coursesRepository.findOne(
      evaluation.module.courseId,
    );
    if (!course) throw new NotFoundException('Course not found');

    if (user.role?.toLowerCase() !== 'admin' && course.authorId !== user.sub) {
      const isEditor = course.editors?.some((e: any) => e.userId === user.sub);
      if (!isEditor) {
        throw new ForbiddenException('Not authorized to delete this question');
      }
    }

    return this.repository.remove(id);
  }
}
