import { Inject, Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../supabase/supabase.module';
import { CreateLessonDto, UpdateLessonDto } from './dto/lesson.dto';

@Injectable()
export class LessonsService {
  constructor(@Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient) {}

  async create(dto: CreateLessonDto) {
    const { data, error } = await this.supabase.from('lessons').insert(dto).select().single();
    if (error) throw error;
    return data;
  }

  async findByCourse(courseId: string) {
    const { data, error } = await this.supabase
      .from('lessons')
      .select('*')
      .eq('course_id', courseId)
      .order('order_index', { ascending: true });
    if (error) throw error;
    return data;
  }

  async findById(id: string) {
    const { data, error } = await this.supabase.from('lessons').select('*').eq('id', id).single();
    if (error) return null;
    return data;
  }

  async update(id: string, dto: UpdateLessonDto) {
    const { data, error } = await this.supabase.from('lessons').update(dto).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async remove(id: string) {
    const { error } = await this.supabase.from('lessons').delete().eq('id', id);
    if (error) throw error;
  }
}
