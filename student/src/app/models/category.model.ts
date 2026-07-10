export interface Category {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  active: boolean;
  createdAt: string;
  _count?: { courses: number; levels: number; subcategories: number };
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
  _count?: { courses: number; grades: number };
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

export interface GradeSubject {
  id: string;
  name: string;
  active: boolean;
  gradeId: string;
  createdAt: string;
}
