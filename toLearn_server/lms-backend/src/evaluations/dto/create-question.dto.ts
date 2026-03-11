import {
  IsString,
  IsInt,
  IsOptional,
  IsUUID,
  Min,
  ValidateNested,
  IsArray,
  IsBoolean,
} from 'class-validator';
import { Type } from 'class-transformer';

class CreateAnswerDto {
  @IsString()
  content: string;

  @IsBoolean()
  isCorrect: boolean;
}

export class CreateQuestionDto {
  @IsString()
  content: string;

  @IsInt()
  @Min(1)
  @IsOptional()
  points?: number;

  @IsUUID()
  evaluationId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateAnswerDto)
  answers: CreateAnswerDto[];
}
