import type { Section } from './curriculum.model';

export interface CourseObjective {
  id: string;
  courseId: string;
  text: string;
  order: number;
}

export interface Course {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  instructorId?: string;
  thumbnailUrl?: string;
  gradeId?: string;
  levelId?: string;
  categoryId?: string;
  gradeSubjectId?: string;
  published: boolean;
  createdAt: string;
  category?: { id: string; name: string } | null;
  level?: { id: string; name: string } | null;
  grade?: { id: string; name: string } | null;
  subject?: { id: string; name: string } | null;
  subcategory?: { id: string; name: string } | null;
  totalVideoMinutes?: number;
  gradeSubject?: { id: string; name: string } | null;
  objectives?: CourseObjective[];
  sections?: Section[];
  _count?: { sections: number; objectives: number };
}
