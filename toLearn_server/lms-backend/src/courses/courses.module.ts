import { Module } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CoursesController } from './courses.controller';
import { CoursesRepository } from './repositories/courses.repository';
import { CourseReviewersController } from './course-reviewers.controller';
import { CourseEditorsController } from './course-editors.controller';

@Module({
  controllers: [
    CoursesController,
    CourseReviewersController,
    CourseEditorsController,
  ],
  providers: [CoursesService, CoursesRepository],
  exports: [CoursesRepository],
})
export class CoursesModule {}
