export interface Progress {
  id: string;
  userId: string;
  lessonId: string;
  completed: boolean;
  progressPercentage?: number;
  timeSpentSeconds?: number;
  updatedAt: string;
}

export interface CourseProgress {
  courseId: string;
  completedLessons: number;
  totalLessons: number;
  percentage: number;
}
