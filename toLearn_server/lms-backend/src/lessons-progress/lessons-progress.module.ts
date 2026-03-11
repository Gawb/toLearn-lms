import { Module } from '@nestjs/common';
import { LessonProgressService } from './lessons-progress.service';
import { LessonProgressController } from './lessons-progress.controller';
import { LessonProgressRepository } from './repositories/lesson-progress.repository';
import { EnrollmentsModule } from '../enrollments/enrollments.module';
import { LessonsModule } from '../lessons/lessons.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [EnrollmentsModule, LessonsModule, UsersModule],
  controllers: [LessonProgressController],
  providers: [LessonProgressService, LessonProgressRepository],
})
export class LessonsProgressModule {}
