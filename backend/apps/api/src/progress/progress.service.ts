import { Inject, Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../supabase/supabase.module';
import { UpdateProgressDto } from './dto/progress.dto';

@Injectable()
export class ProgressService {
  constructor(@Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient) {}

  async upsert(userId: string, lessonId: string, dto: UpdateProgressDto) {
    const { data, error } = await this.supabase
      .from('progress')
      .upsert(
        { user_id: userId, lesson_id: lessonId, ...dto },
        { onConflict: 'user_id, lesson_id' },
      )
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async findByUserAndCourse(userId: string, courseId: string) {
    const { data, error } = await this.supabase
      .from('progress')
      .select('*, lessons(*)')
      .eq('user_id', userId)
      .eq('lessons.course_id', courseId);
    if (error) throw error;
    return data;
  }

  async findOne(userId: string, lessonId: string) {
    const { data, error } = await this.supabase
      .from('progress')
      .select('*')
      .eq('user_id', userId)
      .eq('lesson_id', lessonId)
      .single();
    if (error) return null;
    return data;
  }

  async getCourseProgress(userId: string, courseId: string) {
    const { data: lessons, error: lessonsError } = await this.supabase
      .from('lessons')
      .select('id')
      .eq('course_id', courseId);
    if (lessonsError) throw lessonsError;

    const { data: progress, error: progressError } = await this.supabase
      .from('progress')
      .select('*')
      .eq('user_id', userId)
      .in('lesson_id', lessons.map((l) => l.id));
    if (progressError) throw progressError;

    const completed = progress.filter((p) => p.completed).length;
    return {
      total_lessons: lessons.length,
      completed_lessons: completed,
      percentage: lessons.length > 0 ? Math.round((completed / lessons.length) * 100) : 0,
      progress,
    };
  }
}
