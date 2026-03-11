import { PartialType } from '@nestjs/mapped-types';
import { CreateLessonsProgressDto } from './create-lessons-progress.dto';

export class UpdateLessonsProgressDto extends PartialType(
  CreateLessonsProgressDto,
) {}
