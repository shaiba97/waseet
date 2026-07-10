import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { BottomNav } from './bottom-nav';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, Sidebar, Header, BottomNav],
  template: `
    <app-sidebar />
    <div class="main-area">
      <app-header />
      <main class="p-6">
        <router-outlet />
      </main>
    </div>
    <app-bottom-nav />
  `,
  styleUrl: './layout.css',
})
export class LayoutComponent {}
