export interface GradeSubject {
  id: string;
  name: string;
  active: boolean;
  gradeId: string;
  createdAt: string;
}

export interface Level {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  active: boolean;
  categoryId: string;
  createdAt: string;
  category?: { id: string; name: string } | null;
  _count?: { courses: number };
}

export interface Grade {
  id: string;
  name: string;
  levelId: string;
  description?: string;
  imageUrl?: string;
  active: boolean;
  createdAt: string;
  level?: { id: string; name: string; category?: { id: string; name: string } } | null;
  _count?: { courses: number; subjects: number };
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
  subcategoryId?: string;
  subjectId?: string;
  gradeSubjectId?: string;
  published?: boolean;
  createdAt: string;
  grade?: { id: string; name: string } | null;
  level?: { id: string; name: string } | null;
  category?: { id: string; name: string } | null;
  subcategory?: { id: string; name: string } | null;
  subject?: { id: string; name: string } | null;
  gradeSubject?: { id: string; name: string } | null;
  objectives?: CourseObjective[];
  _count?: { sections: number; objectives: number };
}

export interface CourseObjective {
  id: string;
  courseId: string;
  text: string;
  order: number;
}

export interface CreateCourseDto {
  title: string;
  subtitle?: string;
  description?: string;
  instructorId?: string;
  thumbnailUrl?: string;
  gradeId?: string;
  levelId?: string;
  categoryId?: string;
  subcategoryId?: string;
  subjectId?: string;
  gradeSubjectId?: string;
  published?: boolean;
}

export interface UpdateCourseDto {
  title?: string;
  subtitle?: string;
  description?: string;
  thumbnailUrl?: string;
  gradeId?: string;
  levelId?: string;
  categoryId?: string;
  subcategoryId?: string;
  subjectId?: string;
  gradeSubjectId?: string;
  published?: boolean;
}

export interface CreateObjectiveDto {
  text: string;
  order?: number;
}

export interface UpdateObjectiveDto {
  text?: string;
  order?: number;
}
