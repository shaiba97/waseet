export interface Section {
  id: string;
  courseId: string;
  title: string;
  order: number;
  lessons?: Lesson[];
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
