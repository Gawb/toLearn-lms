import { Test, TestingModule } from '@nestjs/testing';
import { LessonProgressService } from './lessons-progress.service';
import { LessonProgressRepository } from './repositories/lesson-progress.repository';

describe('LessonProgressService', () => {
  let service: LessonProgressService;
  let repository: LessonProgressRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LessonProgressService,
        {
          provide: LessonProgressRepository,
          useValue: {
            toggleProgress: jest.fn(),
            findCompletedLessons: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<LessonProgressService>(LessonProgressService);
    repository = module.get<LessonProgressRepository>(LessonProgressRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('toggle', () => {
    it('debería retornar el estado del progreso desde el repositorio', async () => {
      const expectedResult = { status: 'completed' };
      // Opción A: Mockeamos el resultado directo
      jest
        .spyOn(repository, 'toggleProgress')
        .mockResolvedValue(expectedResult as any);

      const result = await service.toggle('student1', 'lesson1');

      expect(result).toEqual(expectedResult);
      expect(repository.toggleProgress).toHaveBeenCalledWith(
        'student1',
        'lesson1',
      );
    });
  });

  describe('getCourseProgress', () => {
    it('debería retornar solo los IDs de las lecciones completadas', async () => {
      const repoResult = [{ lessonId: 'l1' }, { lessonId: 'l2' }];
      const expectedResult = ['l1', 'l2'];

      jest
        .spyOn(repository, 'findCompletedLessons')
        .mockResolvedValue(repoResult as any);

      const result = await service.getCourseProgress('student1', 'c1');

      expect(result).toEqual(expectedResult);
      expect(repository.findCompletedLessons).toHaveBeenCalledWith(
        'student1',
        'c1',
      );
    });
  });
});
