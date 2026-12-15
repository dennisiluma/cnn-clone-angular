import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { Api } from '../../service/api';



interface Article {
  id: number;
  title: string;
  slug: string;
  status: string;
  categoryName?: string;
  createdAt?: string;
}

@Component({
  selector: 'app-articles',
  imports: [CommonModule, RouterLink],
  templateUrl: './articles.html',
  styleUrl: './articles.css',
})
export class Articles {


  private api = inject(Api);
  private router = inject(Router);


  articles = signal<Article[]>([]);
  loading = signal(true);


  // Status message notification banner state
  statusMessage = signal<{ text: string; isError: boolean } | null>(null);

  // Modal deletion state
  articleToDelete = signal<Article | null>(null);


  showNotification(text: string, isError = false) {
    this.statusMessage.set({ text, isError });
    setTimeout(() => {
      this.statusMessage.set(null);
    }, 5000);
  }


  async ngOnInit() {
    if (!this.api.isAuthenticated() || (!this.api.isAuthor() && !this.api.isAdmin())) {
      this.router.navigate(['/login']);
      return;
    }

    await this.fetchMyArticles();

  }


  async fetchMyArticles() {
    this.loading.set(true);
    try {
      const res: any = await this.api.getMyArticles();
      this.articles.set(res.data || res || []);
    } catch (err: any) {
      this.showNotification(err.message || 'Failed to load your articles.', true);
    } finally {
      this.loading.set(false);
    }
  }

  // Trigger modal confirmation
  handleDeleteClick(article: Article) {
    this.articleToDelete.set(article);
  }

  // Execute confirmed deletion
  async handleConfirmDelete() {
    const target = this.articleToDelete();
    if (!target) return;

    const targetId = target.id;
    this.articleToDelete.set(null);

    try {
      await this.api.deleteArticle(targetId);
      this.articles.update((list) => list.filter((a) => a.id !== targetId));
      this.showNotification('Article deleted successfully.');
    } catch (err: any) {
      this.showNotification(err.message || 'Failed to delete article.', true);
    }
  }


}
