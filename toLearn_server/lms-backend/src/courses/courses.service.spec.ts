import { Test, TestingModule } from '@nestjs/testing';
import { CoursesService } from './courses.service';
import { CoursesRepository } from './repositories/courses.repository';
import { ForbiddenException, NotFoundException } from '@nestjs/common';

const mockCourse = { id: 'course-1', authorId: 'user-1', title: 'Test Course' };

const mockRepository = {
  create: jest.fn(),
  findAll: jest.fn(),
  findOne: jest.fn(),
  update: jest.fn(),
  remove: jest.fn(),
};

describe('CoursesService', () => {
  let service: CoursesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CoursesService,
        {
          provide: CoursesRepository,
          useValue: mockRepository,
        },
      ],
    }).compile();

    service = module.get<CoursesService>(CoursesService);
    jest.clearAllMocks();
  });

  describe('update', () => {
    it('should allow admin to update course', async () => {
      mockRepository.findOne.mockResolvedValue(mockCourse);
      mockRepository.update.mockResolvedValue({
        ...mockCourse,
        title: 'Updated',
      });

      await service.update(
        'course-1',
        { title: 'Updated' },
        { sub: 'admin-user', role: 'admin', email: 'admin@test.com' },
      );
      expect(mockRepository.update).toHaveBeenCalled();
    });

    it('should allow author to update course', async () => {
      mockRepository.findOne.mockResolvedValue(mockCourse);
      mockRepository.update.mockResolvedValue({
        ...mockCourse,
        title: 'Updated',
      });

      await service.update(
        'course-1',
        { title: 'Updated' },
        { sub: 'user-1', role: 'student', email: 'user@test.com' },
      );
      expect(mockRepository.update).toHaveBeenCalled();
    });

    it('should forbid other user to update course', async () => {
      mockRepository.findOne.mockResolvedValue(mockCourse);

      await expect(
        service.update(
          'course-1',
          { title: 'Updated' },
          { sub: 'other-user', role: 'student', email: 'other@test.com' },
        ),
      ).rejects.toThrow(ForbiddenException);
    });

    it('should throw NotFoundException if course does not exist', async () => {
      mockRepository.findOne.mockResolvedValue(null);
      await expect(
        service.update(
          'course-1',
          { title: 'Updated' },
          { sub: 'admin', role: 'admin', email: 'admin@test.com' },
        ),
      ).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should allow admin to remove course', async () => {
      mockRepository.findOne.mockResolvedValue(mockCourse);
      mockRepository.remove.mockResolvedValue(mockCourse);

      await service.remove('course-1', { sub: 'admin-user', role: 'admin', email: 'admin@test.com' });
      expect(mockRepository.remove).toHaveBeenCalled();
    });

    it('should allow author to remove course', async () => {
      mockRepository.findOne.mockResolvedValue(mockCourse);
      mockRepository.remove.mockResolvedValue(mockCourse);

      await service.remove('course-1', { sub: 'user-1', role: 'student', email: 'user@test.com' });
      expect(mockRepository.remove).toHaveBeenCalled();
    });

    it('should forbid other user to remove course', async () => {
      mockRepository.findOne.mockResolvedValue(mockCourse);

      await expect(
        service.remove('course-1', { sub: 'other-user', role: 'student', email: 'other@test.com' }),
      ).rejects.toThrow(ForbiddenException);
    });
  });
});
