import { Component, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { from } from 'rxjs';
import { Api } from '../service/api';



interface Article {
  id: number;
  title: string;
  summary: string;
  slug: string;
  coverImageUrl?: string;
  authorImageUrl?: string;
  category?: { name: string };
  authorUsername?: string;
  createdAt?: string;
}


@Component({
  selector: 'app-home',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {


  private apiService = inject(Api);
  private route = inject(ActivatedRoute);

  articles = signal<Article[]>([]);
  keyword = signal<string>('');
  categoryParam = signal<string | null>(null);
  loading = signal<boolean>(true);
  error = signal<string>('');



  // Computed signals for featured and remaining articles
  featuredArticle = computed(() => this.articles()[0]);
  remainingArticles = computed(() => this.articles().slice(1));



  ngOnInit(): void {
    this.route.queryParamMap.subscribe(params => {
      this.categoryParam.set(params.get('category'));
      this.fetchArticles(this.categoryParam() || undefined, this.keyword());
    });
  }


  fetchArticles(cat?: string, kw?: string): void {
    this.loading.set(true);
    this.error.set('');

    from(this.apiService.getPublishedArticles(cat, kw, 0, 12)).subscribe({
      next: (res: any) => {
        const dataList = Array.isArray(res) ? res : res.data?.content || res.data || [];
        this.articles.set(dataList);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.error?.message || err.message || 'Failed to load news articles.');
        this.loading.set(false);
      }
    });
  }


  handleSearchSubmit(event: Event): void {
    event.preventDefault();
    this.fetchArticles(this.categoryParam() || undefined, this.keyword());
  }


}
