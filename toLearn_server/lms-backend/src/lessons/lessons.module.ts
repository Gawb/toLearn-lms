import { Module } from '@nestjs/common';
import { LessonsService } from './lessons.service';
import { LessonsController } from './lessons.controller';
import { LessonsRepository } from './repositories/lessons.repository';
import { CoursesModule } from '../courses/courses.module';
import { ModulesModule } from '../modules/modules.module';

@Module({
  imports: [CoursesModule, ModulesModule],
  controllers: [LessonsController],
  providers: [LessonsService, LessonsRepository],
  exports: [LessonsRepository],
})
export class LessonsModule {}
