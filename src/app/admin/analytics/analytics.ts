import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { Api } from '../../service/api';



interface PlatformStats {
  totalUsers: number;
  totalAdmins: number;
  totalAuthors: number;
  totalRegularUsers: number;
  totalArticles: number;
  publishedArticles: number;
  draftArticles: number;
  totalCategories: number;
  totalComments: number;
  totalSubscribers: number;
  articlesPerCategory: Record<string, number>;
  averageNewUsersPerDay: number;
  averageNewUsersPerWeek: number;
  averageNewUsersPerMonth: number;
}


@Component({
  selector: 'app-analytics',
  imports: [CommonModule, RouterLink],
  templateUrl: './analytics.html',
  styleUrl: './analytics.css',
})
export class Analytics {


  private api = inject(Api);
  private router = inject(Router);

  stats = signal<PlatformStats | null>(null);
  loading = signal(true);
  error = signal('');


  async ngOnInit() {
    if (!this.api.isAuthenticated() || !this.api.isAdmin()) {
      this.router.navigate(['/login']);
      return;
    }

    try {
      const res: any = await this.api.getPlatformStats();
      this.stats.set(res.data || res);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load platform analytics.');
    } finally {
      this.loading.set(false);
    }
  }

  // Helper to extract category entries as an array for template looping
  getCategoryEntries(): [string, number][] {
    const currentStats = this.stats();
    if (!currentStats || !currentStats.articlesPerCategory) return [];
    return Object.entries(currentStats.articlesPerCategory);
  }
}
