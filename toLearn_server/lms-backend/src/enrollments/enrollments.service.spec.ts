import { Test, TestingModule } from '@nestjs/testing';
import { EnrollmentsService } from './enrollments.service';
import { EnrollmentsRepository } from './repositories/enrollments.repository';
import { ConflictException } from '@nestjs/common';

describe('EnrollmentsService', () => {
  let service: EnrollmentsService;
  let repository: EnrollmentsRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EnrollmentsService,
        {
          provide: EnrollmentsRepository,
          useValue: {
            checkEnrollment: jest.fn(),
            enroll: jest.fn(),
            findStudentEnrollments: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<EnrollmentsService>(EnrollmentsService);
    repository = module.get<EnrollmentsRepository>(EnrollmentsRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('enroll', () => {
    it('debería lanzar error si el estudiante ya está inscrito', async () => {
      const existingEnrollment = {
        id: '1',
        studentId: 'student1',
        courseId: 'course1',
        enrolledAt: new Date(),
      };
      jest
        .spyOn(repository, 'checkEnrollment')
        .mockResolvedValue(existingEnrollment as any);

      await expect(service.enroll('student1', 'course1')).rejects.toThrow(
        ConflictException,
      );

      expect(repository.enroll).not.toHaveBeenCalled();
    });

    it('debería inscribir al estudiante si no está inscrito', async () => {
      jest.spyOn(repository, 'checkEnrollment').mockResolvedValue(null);
      const newEnrollment = {
        id: 'new',
        studentId: 'student1',
        courseId: 'course1',
      };
      jest.spyOn(repository, 'enroll').mockResolvedValue(newEnrollment as any);

      const result = await service.enroll('student1', 'course1');

      expect(result).toEqual(newEnrollment);
      expect(repository.enroll).toHaveBeenCalledWith('student1', 'course1');
    });
  });
});
