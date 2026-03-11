import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateEvaluationDto } from '../dto/create-evaluation.dto';
import { UpdateEvaluationDto } from '../dto/update-evaluation.dto';

@Injectable()
export class EvaluationsRepository {
  constructor(private prisma: PrismaService) {}

  async create(createEvaluationDto: CreateEvaluationDto) {
    const { questions, ...data } = createEvaluationDto;
    return this.prisma.evaluation.create({
      data: {
        ...data,
        questions: {
          create: questions?.map((q) => ({
            content: q.content,
            points: q.points || 10,
            answers: {
              create: q.answers?.map((a) => ({
                content: a.content,
                isCorrect: a.isCorrect,
              })),
            },
          })),
        },
      },
      include: { questions: { include: { answers: true } } },
    });
  }

  async findOne(id: string) {
    return this.prisma.evaluation.findUnique({
      where: { id },
      include: {
        questions: {
          include: {
            answers: true,
          },
        },
        module: true,
      },
    });
  }

  async update(id: string, updateEvaluationDto: UpdateEvaluationDto) {
    const { questions, ...data } = updateEvaluationDto;

    return this.prisma.$transaction(async (prisma) => {
      await prisma.evaluation.update({
        where: { id },
        data: { ...data },
      });

      if (questions) {
        // Delete existing questions (and answers via cascade if configured, checking schema)
        // Assuming schema has onDelete: Cascade for Question->Evaluation
        await prisma.question.deleteMany({ where: { evaluationId: id } });

        // Create new
        for (const q of questions) {
          await prisma.question.create({
            data: {
              content: q.content,
              points: q.points || 10,
              evaluationId: id,
              answers: {
                create: q.answers?.map((a) => ({
                  content: a.content,
                  isCorrect: a.isCorrect,
                })),
              },
            },
          });
        }
      }

      return prisma.evaluation.findUnique({
        where: { id },
        include: { questions: { include: { answers: true } } },
      });
    });
  }

  async remove(id: string) {
    return this.prisma.evaluation.delete({
      where: { id },
    });
  }

  async findByModule(moduleId: string) {
    return this.prisma.evaluation.findUnique({
      where: { moduleId },
      include: {
        questions: {
          include: { answers: true },
        },
      },
    });
  }
}
