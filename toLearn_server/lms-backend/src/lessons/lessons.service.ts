import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { CreateLessonDto } from './dto/create-lesson.dto';
import { LessonsRepository } from './repositories/lessons.repository';
import { CoursesRepository } from '../courses/repositories/courses.repository';
import { ModulesService } from '../modules/modules.service';

@Injectable()
export class LessonsService {
  constructor(
    private readonly repository: LessonsRepository,
    private readonly coursesRepository: CoursesRepository,
    private readonly modulesService: ModulesService,
  ) { }

  async create(createLessonDto: CreateLessonDto, user: any) {
    // Check if module exists
    const module = await this.modulesService.findOne(createLessonDto.moduleId);
    if (!module) {
      throw new NotFoundException(
        `Módulo con ID ${createLessonDto.moduleId} no encontrado`,
      );
    }

    const course = await this.coursesRepository.findOne(module.courseId);
    if (!course) {
      throw new NotFoundException('Curso asociado al módulo no encontrado');
    }

    if (user.role?.toLowerCase() !== 'admin' && course.authorId !== user.sub) {
      const isEditor = course.editors?.some((e: any) => e.userId === user.sub);
      if (!isEditor) {
        throw new ForbiddenException(
          'No tienes permiso para agregar lecciones a este curso',
        );
      }
    }

    return this.repository.create(createLessonDto);
  }

  async update(id: string, updateData: Partial<CreateLessonDto>, user: any) {
    const lesson = await this.repository.findOne(id);
    if (!lesson) {
      throw new NotFoundException(`Lección con ID ${id} no encontrada`);
    }

    const module = await this.modulesService.findOne(lesson.moduleId);
    const course = await this.coursesRepository.findOne(module.courseId);
    if (!course) {
      throw new NotFoundException('Curso asociado al módulo no encontrado');
    }

    if (user.role?.toLowerCase() !== 'admin' && course.authorId !== user.sub) {
      const isEditor = course.editors?.some((e: any) => e.userId === user.sub);
      if (!isEditor) {
        throw new ForbiddenException(
          'No tienes permiso para editar esta lección',
        );
      }
    }

    // If updating moduleId, check new module ownership?
    if (updateData.moduleId && updateData.moduleId !== lesson.moduleId) {
      const newModule = await this.modulesService.findOne(updateData.moduleId);
      if (!newModule)
        throw new NotFoundException(
          `Nuevo Módulo con ID ${updateData.moduleId} no encontrado`,
        );

      const newCourse = await this.coursesRepository.findOne(
        newModule.courseId,
      );
      if (!newCourse)
        throw new NotFoundException(
          'Curso asociado al nuevo módulo no encontrado',
        );

      if (
        user.role?.toLowerCase() !== 'admin' &&
        newCourse.authorId !== user.sub
      ) {
        const isEditor = newCourse.editors?.some(
          (e: any) => e.userId === user.sub,
        );
        if (!isEditor) {
          throw new ForbiddenException(
            'No puedes mover la lección a un curso que no te pertenece',
          );
        }
      }
    }

    return this.repository.update(id, updateData);
  }

  async remove(id: string, user: any) {
    const lesson = await this.repository.findOne(id);
    if (!lesson) {
      throw new NotFoundException(`Lección con ID ${id} no encontrada`);
    }

    const module = await this.modulesService.findOne(lesson.moduleId);
    if (!module)
      throw new NotFoundException(`Módulo asociado a la lección no encontrado`);

    const course = await this.coursesRepository.findOne(module.courseId);
    if (!course) {
      throw new NotFoundException('Curso asociado al módulo no encontrado');
    }

    if (user.role?.toLowerCase() !== 'admin' && course.authorId !== user.sub) {
      const isEditor = course.editors?.some((e: any) => e.userId === user.sub);
      if (!isEditor) {
        throw new ForbiddenException(
          'No tienes permiso para eliminar esta lección',
        );
      }
    }

    return this.repository.remove(id);
  }

  findAllByCourse(courseId: string) {
    return this.repository.findAllByCourse(courseId); // Might fail if repo uses courseId column!
  }

  async findOne(id: string) {
    const lesson = await this.repository.findOne(id);
    if (!lesson) {
      throw new NotFoundException(`Lección con ID ${id} no encontrada`);
    }
    return lesson;
  }
}
