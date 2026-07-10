import { Controller, Get, Post, Patch, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { CategoriesService } from './categories.service';
import { CreateCategoryDto, UpdateCategoryDto, CreateSubcategoryDto, UpdateSubcategoryDto, CreateSubjectDto, UpdateSubjectDto, CreateGradeDto, UpdateGradeDto, CreateLevelDto, UpdateLevelDto, CreateGradeSubjectDto, UpdateGradeSubjectDto } from './dto/categories.dto';
import { JwtAuthGuard, Roles } from '@app/auth';

@UseGuards(JwtAuthGuard)
@Roles('admin')
@Controller('admin/categories')
export class CategoriesController {
  constructor(private readonly categoriesService: CategoriesService) {}

  // --- Category routes (static before param) ---

  @Post()
  async createCategory(@Body() dto: CreateCategoryDto) {
    return this.categoriesService.createCategory(dto);
  }

  @Get()
  async findAllCategories() {
    return this.categoriesService.findAllCategories();
  }

  @Post('levels')
  async createLevel(@Body() dto: CreateLevelDto) {
    return this.categoriesService.createLevel(dto);
  }

  @Get('levels')
  async findAllLevels() {
    return this.categoriesService.findAllLevels();
  }

  @Get('levels/by-category')
  async findLevelsByCategory(@Query('categoryId') categoryId: string) {
    return this.categoriesService.findLevelsByCategory(categoryId);
  }

  @Get('levels/:id')
  async findLevel(@Param('id') id: string) {
    return this.categoriesService.findLevelById(id);
  }

  @Patch('levels/:id')
  async updateLevel(@Param('id') id: string, @Body() dto: UpdateLevelDto) {
    return this.categoriesService.updateLevel(id, dto);
  }

  @Delete('levels/:id')
  async removeLevel(@Param('id') id: string) {
    return this.categoriesService.removeLevel(id);
  }

  @Post('grades')
  async createGrade(@Body() dto: CreateGradeDto) {
    return this.categoriesService.createGrade(dto);
  }

  @Get('grades')
  async findAllGrades() {
    return this.categoriesService.findAllGrades();
  }

  @Get('grades/by-level')
  async findGradesByLevel(@Query('levelId') levelId: string) {
    return this.categoriesService.findGradesByLevel(levelId);
  }

  @Get('grades/:id')
  async findGrade(@Param('id') id: string) {
    return this.categoriesService.findGradeById(id);
  }

  @Patch('grades/:id')
  async updateGrade(@Param('id') id: string, @Body() dto: UpdateGradeDto) {
    return this.categoriesService.updateGrade(id, dto);
  }

  @Delete('grades/:id')
  async removeGrade(@Param('id') id: string) {
    return this.categoriesService.removeGrade(id);
  }

  @Post('grade-subjects')
  async createGradeSubject(@Body() dto: CreateGradeSubjectDto) {
    return this.categoriesService.createGradeSubject(dto);
  }

  @Get('grade-subjects')
  async findGradeSubjects(@Query('gradeId') gradeId: string) {
    return this.categoriesService.findGradeSubjects(gradeId);
  }

  @Patch('grade-subjects/:id')
  async updateGradeSubject(@Param('id') id: string, @Body() dto: UpdateGradeSubjectDto) {
    return this.categoriesService.updateGradeSubject(id, dto);
  }

  @Delete('grade-subjects/:id')
  async removeGradeSubject(@Param('id') id: string) {
    return this.categoriesService.removeGradeSubject(id);
  }

  @Post('subcategories')
  async createSubcategory(@Body() dto: CreateSubcategoryDto) {
    return this.categoriesService.createSubcategory(dto);
  }

  @Get('subcategories')
  async findSubcategories(@Query('categoryId') categoryId: string) {
    return this.categoriesService.findSubcategories(categoryId);
  }

  @Get('subcategories/:id')
  async findSubcategory(@Param('id') id: string) {
    return this.categoriesService.findSubcategoryById(id);
  }

  @Patch('subcategories/:id')
  async updateSubcategory(@Param('id') id: string, @Body() dto: UpdateSubcategoryDto) {
    return this.categoriesService.updateSubcategory(id, dto);
  }

  @Delete('subcategories/:id')
  async removeSubcategory(@Param('id') id: string) {
    return this.categoriesService.removeSubcategory(id);
  }

  @Post('subjects')
  async createSubject(@Body() dto: CreateSubjectDto) {
    return this.categoriesService.createSubject(dto);
  }

  @Get('subjects')
  async findSubjects(@Query('subcategoryId') subcategoryId: string) {
    return this.categoriesService.findSubjects(subcategoryId);
  }

  @Get('subjects/:id')
  async findSubject(@Param('id') id: string) {
    return this.categoriesService.findSubjectById(id);
  }

  @Patch('subjects/:id')
  async updateSubject(@Param('id') id: string, @Body() dto: UpdateSubjectDto) {
    return this.categoriesService.updateSubject(id, dto);
  }

  @Delete('subjects/:id')
  async removeSubject(@Param('id') id: string) {
    return this.categoriesService.removeSubject(id);
  }

  // --- Parameterized category routes (after static) ---

  @Get(':id')
  async findCategory(@Param('id') id: string) {
    return this.categoriesService.findCategoryById(id);
  }

  @Patch(':id')
  async updateCategory(@Param('id') id: string, @Body() dto: UpdateCategoryDto) {
    return this.categoriesService.updateCategory(id, dto);
  }

  @Delete(':id')
  async removeCategory(@Param('id') id: string) {
    return this.categoriesService.removeCategory(id);
  }
}
