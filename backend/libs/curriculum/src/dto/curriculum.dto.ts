import { IsString, IsOptional, IsEnum } from 'class-validator';

export class CreateSectionDto {
  @IsString()
  title: string;

  @IsString()
  courseId: string;

  @IsOptional()
  order?: number;
}

export class UpdateSectionDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  order?: number;
}

export class CreateLessonDto {
  @IsString()
  title: string;

  @IsString()
  sectionId: string;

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

export class CreateLessonItemDto {
  @IsString()
  lessonId: string;

  @IsString()
  kind: 'video' | 'pdf' | 'text';

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  url?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  order?: number;
}

export class UpdateLessonItemDto {
  @IsOptional()
  @IsString()
  kind?: 'video' | 'pdf' | 'text';

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  url?: string;

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  order?: number;
}

export class CreateLessonDescriptionDto {
  @IsString()
  lessonId: string;

  @IsString()
  content: string;

  @IsOptional()
  order?: number;
}

export class UpdateLessonDescriptionDto {
  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  order?: number;
}

export class CreateLessonResourceDto {
  @IsString()
  lessonId: string;

  @IsString()
  title: string;

  @IsString()
  kind: 'pdf' | 'image';

  @IsString()
  url: string;
}

export class UpdateLessonResourceDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  kind?: 'pdf' | 'image';

  @IsOptional()
  @IsString()
  url?: string;
}
