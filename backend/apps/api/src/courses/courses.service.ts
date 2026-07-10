import { Inject, Injectable } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../supabase/supabase.module';
import { CreateCourseDto, UpdateCourseDto } from './dto/course.dto';

@Injectable()
export class CoursesService {
  constructor(@Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient) {}

  async create(dto: CreateCourseDto) {
    const { data, error } = await this.supabase.from('courses').insert(dto).select().single();
    if (error) throw error;
    return data;
  }

  async findAll() {
    const { data, error } = await this.supabase.from('courses').select('*');
    if (error) throw error;
    return data;
  }

  async findById(id: string) {
    const { data, error } = await this.supabase.from('courses').select('*').eq('id', id).single();
    if (error) return null;
    return data;
  }

  async update(id: string, dto: UpdateCourseDto) {
    const { data, error } = await this.supabase.from('courses').update(dto).eq('id', id).select().single();
    if (error) throw error;
    return data;
  }

  async remove(id: string) {
    const { error } = await this.supabase.from('courses').delete().eq('id', id);
    if (error) throw error;
  }
}
