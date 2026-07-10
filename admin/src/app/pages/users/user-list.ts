import { Component, inject, signal, computed, viewChild, OnInit, OnDestroy, PLATFORM_ID } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { DatePipe, isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UsersService } from '../../services/users.service';
import { UserFormComponent } from './user-form';
import { lucideIcon } from '../../utils/lucide';
import { Search, Users, Plus } from 'lucide';
import type { IconNode } from 'lucide';
import type { User } from '../../models';

@Component({
  selector: 'app-user-list',
  imports: [FormsModule, DatePipe, RouterLink, UserFormComponent],
  templateUrl: './user-list.html',
})
export class UserListPage implements OnInit, OnDestroy {
  readonly #users = inject(UsersService);
  readonly #sanitizer = inject(DomSanitizer);
  readonly #platformId = inject(PLATFORM_ID);
  readonly #boundHandler = (e: Event) => this.#onEntityChange(e as CustomEvent<{ domain: string; action: string; entityId: string }>);

  constructor() {
    addEventListener('entity:change', this.#boundHandler);
  }

  readonly #ic = (icon: IconNode, size?: number): SafeHtml =>
    this.#sanitizer.bypassSecurityTrustHtml(lucideIcon(icon, size));

  protected readonly searchIcon = this.#ic(Search, 14);
  protected readonly usersIcon = this.#ic(Users, 32);
  protected readonly plusIcon = this.#ic(Plus, 14);

  protected readonly form = viewChild(UserFormComponent);
  protected readonly showForm = signal(false);

  protected readonly loading = signal(true);
  protected readonly users = signal<User[]>([]);
  protected readonly search = signal('');

  protected roleLabel(user: User): string {
    const role = user.role || 'student';
    const labels: Record<string, string> = { student: 'طالب', admin: 'مشرف' };
    return labels[role] || role;
  }

  async ngOnInit(): Promise<void> {
    await this.#loadData();
  }

  async #loadData(): Promise<void> {
    try {
      this.users.set(await this.#users.findAll());
    } finally {
      this.loading.set(false);
    }
  }

  #onEntityChange(event: CustomEvent<{ domain: string; action: string; entityId: string }>): void {
    if (event.detail.domain === 'users') {
      this.#loadData();
    }
  }

  ngOnDestroy(): void {
    if (isPlatformBrowser(this.#platformId)) {
      removeEventListener('entity:change', this.#boundHandler);
    }
  }

  protected readonly filtered = computed(() => {
    const q = this.search().toLowerCase();
    if (!q) return this.users();
    return this.users().filter(u =>
      u.email.toLowerCase().includes(q) ||
      (u.fullName?.toLowerCase().includes(q)) ||
      (u.role?.toLowerCase().includes(q))
    );
  });

  protected openNew(): void {
    this.showForm.set(true);
    this.form()?.open();
  }

  protected openEdit(user: User): void {
    this.showForm.set(true);
    this.form()?.open(user);
  }

  protected closeForm(): void {
    this.showForm.set(false);
  }

  protected onSaved(user: User): void {
    this.showForm.set(false);
    this.users.update(list => {
      const idx = list.findIndex(u => u.id === user.id);
      if (idx >= 0) {
        const copy = [...list];
        copy[idx] = user;
        return copy;
      }
      return [user, ...list];
    });
  }

  protected async deleteUser(id: string): Promise<void> {
    if (!confirm('هل أنت متأكد من حذف هذا المستخدم؟ لا يمكن التراجع عن هذا الإجراء.')) return;
    try {
      await this.#users.remove(id);
      this.users.update(list => list.filter(u => u.id !== id));
    } catch { /* ignore */ }
  }
}
