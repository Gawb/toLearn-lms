import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';
import { Role } from '@prisma/client';

@Injectable()
export class UsersRepository {
  constructor(private prisma: PrismaService) { }

  async create(data: CreateUserDto) {
    return this.prisma.user.create({
      data,
    });
  }

  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async update(id: string, data: UpdateUserDto) {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async updateRole(id: string, role: string) {
    return this.prisma.user.update({
      where: { id },
      data: { role: role as Role },
    });
  }

  async updatePoints(id: string, points: number) {
    return this.prisma.user.update({
      where: { id },
      data: { points: { increment: points } },
    });
  }

  async remove(id: string) {
    // Ejecutar borrado en cascada manualmente dentro de una transacción
    return this.prisma.$transaction(async (tx) => {
      // 1. Borrar progreso de lecciones asociado al estudiante
      await tx.lessonProgress.deleteMany({
        where: { studentId: id },
      });

      // 2. Borrar resultados de evaluaciones del estudiante
      await tx.evaluationResult.deleteMany({
        where: { studentId: id },
      });

      // 3. Borrar inscripciones del estudiante
      await tx.enrollment.deleteMany({
        where: { studentId: id },
      });

      // 4. Intentar borrar el usuario
      // Nota: Si el usuario es autor de cursos, esto fallará si existen cursos asociados.
      // Para ese caso, se debería manejar una lógica de reasignación o borrado explícito de cursos.
      return tx.user.delete({
        where: { id },
      });
    });
  }
  async findAllStudentsWithProgress() {
    return this.prisma.user.findMany({
      where: {
        role: Role.STUDENT,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        points: true,
        role: true,
        enrollments: {
          select: {
            status: true,
            progress: true,
            course: {
              select: {
                id: true,
                title: true,
              },
            },
          },
        },
      },
    });
  }
}
