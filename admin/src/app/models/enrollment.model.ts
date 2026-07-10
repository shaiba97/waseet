import type { Course } from './course.model';
import type { User } from './user.model';

export type EnrollmentStatus = 'active' | 'completed' | 'dropped';

export interface Enrollment {
  id: string;
  user_id: string;
  course_id: string;
  status: EnrollmentStatus;
  enrolled_at: string;
  courses?: Course;
  users?: User;
}

export interface CreateEnrollmentDto {
  course_id: string;
  status?: EnrollmentStatus;
}

export interface UpdateEnrollmentDto {
  status?: EnrollmentStatus;
}
