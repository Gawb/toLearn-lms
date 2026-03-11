import {
  IsString,
  IsInt,
  IsOptional,
  IsUUID,
  Min,
  Max,
  IsArray,
  ValidateNested,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';

class AnswerDto {
  @IsString()
  content: string;

  @IsBoolean()
  @IsOptional()
  isCorrect?: boolean;
}

class QuestionDto {
  @IsString()
  content: string;

  @IsInt()
  @IsOptional()
  points?: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => AnswerDto)
  answers: AnswerDto[];
}

export class CreateEvaluationDto {
  @IsString()
  title: string;

  @IsInt()
  @Min(0)
  @Max(100)
  @IsOptional()
  passingThreshold?: number;

  @IsUUID()
  moduleId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => QuestionDto)
  @IsOptional()
  questions?: QuestionDto[];
}
