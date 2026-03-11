import { Test, TestingModule } from '@nestjs/testing';
import { LessonsService } from './lessons.service';
import { LessonsRepository } from './repositories/lessons.repository';
import { CoursesRepository } from '../courses/repositories/courses.repository';
import { ModulesService } from '../modules/modules.service';
import { NotFoundException, ForbiddenException } from '@nestjs/common';

describe('LessonsService', () => {
  let service: LessonsService;
  let repository: LessonsRepository;
  let coursesRepository: CoursesRepository;
  let modulesService: ModulesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LessonsService,
        {
          provide: LessonsRepository,
          useValue: {
            create: jest.fn(),
            findAllByCourse: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
        {
          provide: CoursesRepository,
          useValue: {
            findOne: jest.fn(),
          },
        },
        {
          provide: ModulesService,
          useValue: {
            findOne: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<LessonsService>(LessonsService);
    repository = module.get<LessonsRepository>(LessonsRepository);
    coursesRepository = module.get<CoursesRepository>(CoursesRepository);
    modulesService = module.get<ModulesService>(ModulesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    const dto = { title: 'Intro', content: 'Video url', moduleId: 'm1' };
    const user = { sub: 'u1', role: 'teacher' };

    it('debería llamar al repositorio para crear una lección si es el autor', async () => {
      const course = { id: 'c1', authorId: 'u1' };
      const expectedResult = { id: 'l1', ...dto };

      jest.spyOn(modulesService, 'findOne').mockResolvedValue({ id: 'm1', courseId: 'c1' } as any);
      jest.spyOn(coursesRepository, 'findOne').mockResolvedValue(course as any);
      jest.spyOn(repository, 'create').mockResolvedValue(expectedResult as any);

      const result = await service.create(dto, user);

      expect(result).toEqual(expectedResult);
      expect(repository.create).toHaveBeenCalledWith(dto);
    });

    it('debería lanzar NotFoundException si el curso no existe', async () => {
      jest.spyOn(modulesService, 'findOne').mockResolvedValue({ id: 'm1', courseId: 'c1' } as any);
      jest.spyOn(coursesRepository, 'findOne').mockResolvedValue(null);

      await expect(service.create(dto, user)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('debería lanzar ForbiddenException si no es ni admin ni autor', async () => {
      const course = { id: 'c1', authorId: 'other-user' };
      jest.spyOn(modulesService, 'findOne').mockResolvedValue({ id: 'm1', courseId: 'c1' } as any);
      jest.spyOn(coursesRepository, 'findOne').mockResolvedValue(course as any);

      await expect(service.create(dto, user)).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('debería permitir crear si es admin aunque no sea el autor', async () => {
      const adminUser = { sub: 'admin-id', role: 'admin' };
      const course = { id: 'c1', authorId: 'u1' };
      const expectedResult = { id: 'l1', ...dto };

      jest.spyOn(modulesService, 'findOne').mockResolvedValue({ id: 'm1', courseId: 'c1' } as any);
      jest.spyOn(coursesRepository, 'findOne').mockResolvedValue(course as any);
      jest.spyOn(repository, 'create').mockResolvedValue(expectedResult as any);

      const result = await service.create(dto, adminUser);

      expect(result).toEqual(expectedResult);
    });
  });

  describe('findAllByCourse', () => {
    it('debería llamar al repositorio para buscar lecciones por curso', async () => {
      const courseId = 'c1';
      const expectedLessons = [{ id: 'l1', title: 'Intro', courseId }];

      jest
        .spyOn(repository, 'findAllByCourse')
        .mockResolvedValue(expectedLessons as any);

      const result = await service.findAllByCourse(courseId);

      expect(result).toEqual(expectedLessons);
      expect(repository.findAllByCourse).toHaveBeenCalledWith(courseId);
    });
  });
});
