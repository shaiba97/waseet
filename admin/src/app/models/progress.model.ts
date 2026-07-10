export interface Progress {
  user_id: string;
  lesson_id: string;
  completed?: boolean;
  progress_percentage?: number;
  time_spent_seconds?: number;
  updated_at: string;
}

export interface UpdateProgressDto {
  completed?: boolean;
  progress_percentage?: number;
  time_spent_seconds?: number;
}

export interface CourseProgress {
  total_lessons: number;
  completed_lessons: number;
  percentage: number;
  progress: Progress[];
}
