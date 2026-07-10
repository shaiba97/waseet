export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  status: string;
  enrolledAt: string;
  course?: {
    id: string;
    title: string;
    subtitle?: string;
    thumbnailUrl?: string;
    category?: { id: string; name: string } | null;
    level?: { id: string; name: string } | null;
    grade?: { id: string; name: string } | null;
    _count?: { sections: number; lessons?: number };
  };
}
