export interface Category {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  active: boolean;
  createdAt: string;
  _count?: { subcategories: number };
}

export interface Subcategory {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  active: boolean;
  categoryId: string;
  createdAt: string;
  category?: Category;
  _count?: { subjects: number };
}

export interface Subject {
  id: string;
  name: string;
  description?: string;
  imageUrl?: string;
  active: boolean;
  subcategoryId: string;
  createdAt: string;
  subcategory?: Subcategory & { category?: Category };
}

export interface CreateCategoryDto {
  name: string;
  description?: string;
  imageUrl?: string;
}

export interface UpdateCategoryDto {
  name?: string;
  description?: string;
  imageUrl?: string;
  active?: boolean;
}

export interface CreateSubcategoryDto {
  name: string;
  categoryId: string;
  description?: string;
  imageUrl?: string;
}

export interface UpdateSubcategoryDto {
  name?: string;
  description?: string;
  imageUrl?: string;
  active?: boolean;
}

export interface CreateSubjectDto {
  name: string;
  subcategoryId: string;
  description?: string;
  imageUrl?: string;
}

export interface UpdateSubjectDto {
  name?: string;
  description?: string;
  imageUrl?: string;
  active?: boolean;
}
