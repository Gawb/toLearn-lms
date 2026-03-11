import { Test, TestingModule } from '@nestjs/testing';
import { LessonProgressController } from './lessons-progress.controller';
import { LessonProgressService } from './lessons-progress.service';
import { JwtService } from '@nestjs/jwt';

describe('LessonProgressController', () => {
  let controller: LessonProgressController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LessonProgressController],
      providers: [
        {
          provide: LessonProgressService,
          useValue: {
            toggle: jest.fn(),
            getCourseProgress: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            verifyAsync: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<LessonProgressController>(LessonProgressController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
