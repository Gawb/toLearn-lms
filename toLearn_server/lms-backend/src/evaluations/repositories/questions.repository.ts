import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateQuestionDto } from '../dto/create-question.dto';
import { UpdateQuestionDto } from '../dto/update-question.dto';

@Injectable()
export class QuestionsRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateQuestionDto) {
    const { answers, ...questionData } = data;
    return this.prisma.question.create({
      data: {
        ...questionData,
        answers: {
          create: answers,
        },
      },
      include: { answers: true },
    });
  }

  async findOne(id: string) {
    return this.prisma.question.findUnique({
      where: { id },
      include: {
        answers: true,
        evaluation: {
          include: { module: true },
        },
      },
    });
  }

  async update(id: string, data: UpdateQuestionDto) {
    const { answers, ...questionData } = data;

    // Handling nested update for answers is complex (create/update/delete).
    // For simplicity, we might replace answers or handle them separately.
    // Or if 'answers' is provided, we delete old ones and create new ones (simplest approach for now).

    if (answers) {
      // Transactional update
      return this.prisma.$transaction(async (prisma) => {
        await prisma.answer.deleteMany({ where: { questionId: id } });

        return prisma.question.update({
          where: { id },
          data: {
            ...questionData,
            answers: {
              create: answers,
            },
          },
          include: { answers: true },
        });
      });
    }

    return this.prisma.question.update({
      where: { id },
      data: questionData,
      include: { answers: true },
    });
  }

  async remove(id: string) {
    return this.prisma.question.delete({
      where: { id },
    });
  }
}
