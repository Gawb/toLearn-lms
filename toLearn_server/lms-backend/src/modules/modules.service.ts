import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import { CreateModuleDto } from './dto/create-module.dto';
import { UpdateModuleDto } from './dto/update-module.dto';

@Injectable()
export class ModulesService {
  constructor(private prisma: PrismaService) {}

  async create(createModuleDto: CreateModuleDto, user: any) {
    const { courseId, ...data } = createModuleDto;

    // Check if course exists
    const course = await this.prisma.course.findUnique({
      where: { id: courseId },
      include: { editors: { select: { userId: true } } },
    });
    if (!course) {
      throw new NotFoundException(`Course with ID ${courseId} not found`);
    }

    if (user.role?.toLowerCase() !== 'admin' && course.authorId !== user.sub) {
      const isEditor = course.editors.some((e) => e.userId === user.sub);
      if (!isEditor) {
        throw new ForbiddenException(
          'No tienes permiso para modificar este curso',
        );
      }
    }

    return this.prisma.module.create({
      data: {
        ...data,
        courseId,
      },
      include: {
        lessons: true,
      },
    });
  }

  async findAllByCourse(courseId: string) {
    return this.prisma.module.findMany({
      where: { courseId },
      include: {
        lessons: true,
      },
      orderBy: {
        order: 'asc',
      },
    });
  }

  async findOne(id: string) {
    const module = await this.prisma.module.findUnique({
      where: { id },
      include: {
        lessons: true,
      },
    });
    if (!module) {
      throw new NotFoundException(`Module with ID ${id} not found`);
    }
    return module;
  }

  async update(id: string, updateModuleDto: UpdateModuleDto, user: any) {
    const module = await this.prisma.module.findUnique({
      where: { id },
      include: {
        course: { include: { editors: { select: { userId: true } } } },
      },
    });
    if (!module) {
      throw new NotFoundException(`Module with ID ${id} not found`);
    }

    if (
      user.role?.toLowerCase() !== 'admin' &&
      module.course.authorId !== user.sub
    ) {
      const isEditor = module.course.editors.some((e) => e.userId === user.sub);
      if (!isEditor) {
        throw new ForbiddenException(
          'No tienes permiso para modificar este módulo',
        );
      }
    }

    return this.prisma.module.update({
      where: { id },
      data: updateModuleDto,
      include: {
        lessons: true,
      },
    });
  }

  async remove(id: string, user: any) {
    const module = await this.prisma.module.findUnique({
      where: { id },
      include: {
        course: { include: { editors: { select: { userId: true } } } },
      },
    });
    if (!module) {
      throw new NotFoundException(`Module with ID ${id} not found`);
    }

    if (
      user.role?.toLowerCase() !== 'admin' &&
      module.course.authorId !== user.sub
    ) {
      const isEditor = module.course.editors.some((e) => e.userId === user.sub);
      if (!isEditor) {
        throw new ForbiddenException(
          'No tienes permiso para eliminar este módulo',
        );
      }
    }

    return this.prisma.module.delete({
      where: { id },
    });
  }
}
