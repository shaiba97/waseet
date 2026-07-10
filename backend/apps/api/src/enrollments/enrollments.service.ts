import { Inject, Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../supabase/supabase.module';
import { CreateEnrollmentDto, UpdateEnrollmentDto } from './dto/enrollment.dto';

@Injectable()
export class EnrollmentsService {
  constructor(@Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient) {}

  async create(dto: CreateEnrollmentDto) {
    const { data, error } = await this.supabase.from('enrollments').insert(dto).select().single();
    if (error) throw error;
    return data;
  }

  async findByUser(userId: string) {
    const { data, error } = await this.supabase
      .from('enrollments')
      .select('*, courses(*)')
      .eq('user_id', userId);
    if (error) throw error;
    return data;
  }

  async findByCourse(courseId: string) {
    const { data, error } = await this.supabase
      .from('enrollments')
      .select('*, users(*)')
      .eq('course_id', courseId);
    if (error) throw error;
    return data;
  }

  async update(id: string, dto: UpdateEnrollmentDto) {
    const { data, error } = await this.supabase
      .from('enrollments')
      .update(dto)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  }

  async remove(id: string) {
    const { error } = await this.supabase.from('enrollments').delete().eq('id', id);
    if (error) throw error;
  }
}
