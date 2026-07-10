import { Component, inject, signal, OnInit } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CoursesService } from '../../services/courses.service';
import { CategoriesService } from '../../services/categories.service';
import { getErrorMsg } from '../../utils/error';
import { lucideIcon } from '../../utils/lucide';
import { ChevronLeft, AlertCircle, LoaderCircle, Plus, X, GripVertical } from 'lucide';
import type { IconNode } from 'lucide';
import type { Category, Subcategory, Subject, CourseObjective, Grade, Level, GradeSubject } from '../../models';

@Component({
  selector: 'app-course-form',
  imports: [FormsModule, RouterLink],
  templateUrl: './course-form.html',
})
export class CourseFormPage implements OnInit {
  readonly #courses = inject(CoursesService);
  readonly #categories = inject(CategoriesService);
  readonly #route = inject(ActivatedRoute);
  readonly #router = inject(Router);
  readonly #sanitizer = inject(DomSanitizer);

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly chevronIcon = this.#ic(ChevronLeft, 12);
  protected readonly alertIcon = this.#ic(AlertCircle, 14);
  protected readonly spinnerIcon = this.#ic(LoaderCircle, 14);
  protected readonly plusIcon = this.#ic(Plus, 14);
  protected readonly xIcon = this.#ic(X, 14);
  protected readonly gripIcon = this.#ic(GripVertical, 14);

  protected readonly isEdit = signal(false);
  protected readonly saving = signal(false);
  protected readonly error = signal('');
  protected readonly courseId = signal('');

  protected readonly categories = signal<Category[]>([]);
  protected readonly subcategories = signal<Subcategory[]>([]);
  protected readonly subjects = signal<Subject[]>([]);
  protected readonly gradeSubjects = signal<GradeSubject[]>([]);
  protected readonly grades = signal<Grade[]>([]);
  protected readonly levels = signal<Level[]>([]);
  protected readonly objectives = signal<CourseObjective[]>([]);

  protected title = '';
  protected subtitle = '';
  protected description = '';
  protected thumbnailUrl = '';
  protected published = false;
  protected selectedCategoryId = '';
  protected selectedGradeId = '';
  protected selectedLevelId = '';
  protected selectedSubcategoryId = '';
  protected selectedSubjectId = '';
  protected selectedGradeSubjectId = '';

  // new objective input
  protected newObjective = '';

  async ngOnInit(): Promise<void> {
    try {
      const [cats, grs, lvls] = await Promise.all([
        this.#categories.findAllCategories(),
        this.#categories.findAllGrades(),
        this.#categories.findAllLevels(),
      ]);
      this.categories.set(cats);
      this.grades.set(grs);
      this.levels.set(lvls);
    } catch { /* ignore */ }

    const id = this.#route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit.set(true);
      this.courseId.set(id);
      try {
        const course = await this.#courses.findById(id);
        this.title = course.title;
        this.subtitle = course.subtitle ?? '';
        this.description = course.description ?? '';
        this.thumbnailUrl = course.thumbnailUrl ?? '';
        this.published = course.published ?? false;
        this.selectedGradeId = course.gradeId ?? '';
        this.selectedLevelId = course.levelId ?? '';
        this.selectedCategoryId = course.categoryId ?? '';
        this.selectedSubcategoryId = course.subcategoryId ?? '';
        this.selectedSubjectId = course.subjectId ?? '';
        this.selectedGradeSubjectId = course.gradeSubjectId ?? '';
        this.objectives.set(course.objectives ?? []);

        if (this.selectedCategoryId) {
          this.subcategories.set(await this.#categories.findSubcategories(this.selectedCategoryId));
        }
        if (this.selectedSubcategoryId) {
          this.subjects.set(await this.#categories.findSubjects(this.selectedSubcategoryId));
        }
        if (this.selectedLevelId) {
          await this.onLevelChange();
        }
        if (this.selectedGradeId) {
          await this.onGradeChange();
        }
      } catch (err: unknown) {
        this.error.set(getErrorMsg(err));
      }
    }
  }

  async onCategoryChange(): Promise<void> {
    this.selectedSubcategoryId = '';
    this.selectedSubjectId = '';
    this.subcategories.set([]);
    this.subjects.set([]);
    if (this.selectedCategoryId) {
      this.subcategories.set(await this.#categories.findSubcategories(this.selectedCategoryId));
    }
  }

  async onSubcategoryChange(): Promise<void> {
    this.selectedSubjectId = '';
    this.subjects.set([]);
    if (this.selectedSubcategoryId) {
      this.subjects.set(await this.#categories.findSubjects(this.selectedSubcategoryId));
    }
  }

  async onLevelChange(): Promise<void> {
    this.selectedGradeId = '';
    this.selectedGradeSubjectId = '';
    this.gradeSubjects.set([]);
    if (this.selectedLevelId) {
      this.grades.set(await this.#categories.findGradesByLevel(this.selectedLevelId));
    } else {
      this.grades.set(await this.#categories.findAllGrades());
    }
  }

  async onGradeChange(): Promise<void> {
    this.selectedGradeSubjectId = '';
    if (this.selectedGradeId) {
      this.gradeSubjects.set(await this.#categories.findGradeSubjects(this.selectedGradeId));
    } else {
      this.gradeSubjects.set([]);
    }
  }

  addObjective(): void {
    const text = this.newObjective.trim();
    if (!text) return;
    this.objectives.update(list => [...list, { id: '', courseId: this.courseId(), text, order: list.length + 1 }]);
    this.newObjective = '';
  }

  removeObjective(index: number): void {
    this.objectives.update(list => list.filter((_, i) => i !== index));
  }

  async submit(): Promise<void> {
    this.saving.set(true);
    this.error.set('');

    try {
      const id = this.#route.snapshot.paramMap.get('id');
      const data = {
        title: this.title,
        subtitle: this.subtitle || undefined,
        description: this.description || undefined,
        thumbnailUrl: this.thumbnailUrl || undefined,
        gradeId: this.selectedGradeId || undefined,
        levelId: this.selectedLevelId || undefined,
        categoryId: this.selectedCategoryId || undefined,
        subcategoryId: this.selectedSubcategoryId || undefined,
        subjectId: this.selectedSubjectId || undefined,
        gradeSubjectId: this.selectedGradeSubjectId || undefined,
        published: this.published,
      };

      let courseId: string;
      if (id) {
        await this.#courses.update(id, data);
        courseId = id;
      } else {
        const created = await this.#courses.create(data);
        courseId = created.id;
      }

      // Sync objectives: delete removed, create/add new ones
      const existing = this.objectives().filter(o => o.id);
      const newOnes = this.objectives().filter(o => !o.id);

      // For editing existing course, we need to figure out which objectives to keep/delete
      if (id) {
        const serverObjs = await this.#courses.findObjectives(courseId);
        const serverIds = new Set(serverObjs.map(o => o.id));
        const keepIds = new Set(existing.map(o => o.id));
        for (const sobj of serverObjs) {
          if (!keepIds.has(sobj.id)) {
            await this.#courses.removeObjective(sobj.id);
          }
        }
        // update existing
        for (const obj of existing) {
          await this.#courses.updateObjective(obj.id, { text: obj.text });
        }
      }

      for (const obj of newOnes) {
        await this.#courses.createObjective(courseId, { text: obj.text });
      }

      await this.#router.navigateByUrl('/courses');
    } catch (err: unknown) {
      this.error.set(getErrorMsg(err));
    } finally {
      this.saving.set(false);
    }
  }
}
