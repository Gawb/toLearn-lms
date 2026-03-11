import { Module } from '@nestjs/common';
import { EvaluationsService } from './evaluations.service';
import { EvaluationsController } from './evaluations.controller';
import { QuestionsService } from './questions.service';
import { QuestionsController } from './questions.controller';
import { EvaluationsRepository } from './repositories/evaluations.repository';
import { QuestionsRepository } from './repositories/questions.repository';
import { ModulesModule } from '../modules/modules.module';
import { CoursesModule } from '../courses/courses.module';

import { EnrollmentsModule } from '../enrollments/enrollments.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [ModulesModule, CoursesModule, EnrollmentsModule, UsersModule],
  controllers: [EvaluationsController, QuestionsController],
  providers: [
    EvaluationsService,
    EvaluationsRepository,
    QuestionsService,
    QuestionsRepository,
  ],
  exports: [EvaluationsService],
})
export class EvaluationsModule {}
