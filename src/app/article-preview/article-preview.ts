import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { Api } from '../service/api';




interface ArticleResponse {
  id: number;
  title: string;
  content: string;
  coverImageUrl?: string;
  authorImageUrl?: string;
  status: string;
  categoryName?: string;
  authorUsername?: string;
  createdAt?: string;
}


@Component({
  selector: 'app-article-preview',
  imports: [CommonModule, RouterLink],
  templateUrl: './article-preview.html',
  styleUrl: './article-preview.css',
})
export class ArticlePreview {


  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private api = inject(Api);


  article = signal<ArticleResponse | null>(null);

  loading = signal(true);
  error = signal('');
  articleId = signal<number>(0);


  ngOnInit() {
    if (!this.api.isAuthenticated() || (!this.api.isAuthor() && !this.api.isAdmin())) {
      this.router.navigate(['/login']);
      return;
    }

    this.route.paramMap.subscribe(params => {
      const idParam = params.get('id');
      if (idParam) {
        const id = Number(idParam);
        this.articleId.set(id);
        this.fetchArticlePreview(id);
      }
    });
  }

  async fetchArticlePreview(id: number) {
    this.loading.set(true);
    this.error.set('');
    try {
      const res: any = await this.api.previewArticle(id);
      this.article.set(res.data || res);
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load article preview.');
    } finally {
      this.loading.set(false);
    }
  }


}
