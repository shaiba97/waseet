import { IsString, IsOptional, IsEnum } from 'class-validator';

export class CreateLessonDto {
  @IsString()
  sectionId: string;

  @IsString()
  title: string;

  @IsEnum(['LECTURE', 'QUIZ', 'ASSIGNMENT'])
  type: 'LECTURE' | 'QUIZ' | 'ASSIGNMENT';

  @IsOptional()
  order?: number;
}

export class UpdateLessonDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsEnum(['LECTURE', 'QUIZ', 'ASSIGNMENT'])
  type?: 'LECTURE' | 'QUIZ' | 'ASSIGNMENT';

  @IsOptional()
  order?: number;
}
