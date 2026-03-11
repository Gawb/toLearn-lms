// src/lessons/dto/create-lesson.dto.ts
import { IsString, IsOptional, IsUUID, IsIn } from 'class-validator';

export class CreateLessonDto {
  @IsString()
  title: string;

  @IsString()
  content: string;

  @IsOptional()
  @IsString()
  videoUrl?: string;

  @IsOptional()
  @IsString()
  @IsIn(['VIDEO', 'PDF', 'GOOGLE_DOC'])
  resourceType?: string;

  @IsUUID()
  moduleId: string;
}
