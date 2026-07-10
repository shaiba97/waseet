export interface Lesson {
  id: string;
  courseId: string;
  title: string;
  description?: string;
  contentUrl?: string;
  orderIndex?: number;
  durationMinutes?: number;
  createdAt: string;
}

export interface CreateLessonDto {
  courseId: string;
  title: string;
  description?: string;
  contentUrl?: string;
  orderIndex?: number;
  durationMinutes?: number;
}

export interface UpdateLessonDto {
  title?: string;
  description?: string;
  contentUrl?: string;
  orderIndex?: number;
  durationMinutes?: number;
}
