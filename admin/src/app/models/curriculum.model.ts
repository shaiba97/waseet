export interface Section {
  id: string;
  courseId: string;
  title: string;
  order: number;
  _count?: { lessons: number };
}

export interface Lesson {
  id: string;
  sectionId: string;
  title: string;
  type: 'LECTURE' | 'QUIZ' | 'ASSIGNMENT';
  order: number;
  items?: LessonItem[];
  descriptions?: LessonDescription[];
  resources?: LessonResource[];
  _count?: { items: number; descriptions: number; resources: number };
}

export interface LessonItem {
  id: string;
  lessonId: string;
  kind: 'video' | 'pdf' | 'text';
  title?: string;
  url?: string;
  content?: string;
  order: number;
}

export interface LessonDescription {
  id: string;
  lessonId: string;
  content: string;
  order: number;
}

export interface LessonResource {
  id: string;
  lessonId: string;
  title: string;
  kind: 'pdf' | 'image';
  url: string;
}

export interface CreateSectionDto {
  title: string;
  courseId: string;
}

export interface UpdateSectionDto {
  title?: string;
  order?: number;
}

export interface CreateLessonDto {
  title: string;
  sectionId: string;
  type: 'LECTURE' | 'QUIZ' | 'ASSIGNMENT';
}

export interface UpdateLessonDto {
  title?: string;
  type?: 'LECTURE' | 'QUIZ' | 'ASSIGNMENT';
  order?: number;
}

export interface CreateLessonItemDto {
  lessonId: string;
  kind: 'video' | 'pdf' | 'text';
  title?: string;
  url?: string;
  content?: string;
}

export interface UpdateLessonItemDto {
  kind?: 'video' | 'pdf' | 'text';
  title?: string;
  url?: string;
  content?: string;
}

export interface CreateLessonDescriptionDto {
  lessonId: string;
  content: string;
}

export interface UpdateLessonDescriptionDto {
  content?: string;
}

export interface CreateLessonResourceDto {
  lessonId: string;
  title: string;
  kind: 'pdf' | 'image';
  url: string;
}

export interface UpdateLessonResourceDto {
  title?: string;
  kind?: 'pdf' | 'image';
  url?: string;
}
