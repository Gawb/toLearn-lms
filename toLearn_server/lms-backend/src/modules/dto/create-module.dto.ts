import {
  IsNotEmpty,
  IsString,
  IsInt,
  Min,
  IsOptional,
  IsUUID,
} from 'class-validator';

export class CreateModuleDto {
  @IsNotEmpty()
  @IsString()
  title: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  order?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  weight?: number;

  @IsNotEmpty()
  @IsUUID()
  courseId: string;
}
