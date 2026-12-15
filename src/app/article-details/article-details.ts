import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Api } from '../service/api';


interface Comment {
  id: number;
  content: string;
  username?: string;
  createdAt?: string;
}

interface Article {
  id: number;
  title: string;
  slug: string;
  content: string;
  coverImageUrl?: string;
  authorImageUrl?: string;
  categoryName?: string;
  authorUsername?: string;
  publishedAt?: string;
  createdAt?: string;
}

@Component({
  selector: 'app-article-details',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './article-details.html',
  styleUrl: './article-details.css',
})
export class ArticleDetails {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  public api = inject(Api);


  article = signal<Article | null>(null);
  comments = signal<Comment[]>([]);

  newComment = signal('');

  loading = signal(true);
  commentLoading = signal(false);
  showLoginModal = signal(false);
  error = signal('');


  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const slug = params.get('slug');
      if (slug) {
        this.fetchArticleData(slug);
      }
    });
  }
  async fetchArticleData(slug: string) {
    this.loading.set(true);
    this.error.set('');
    try {
      const articleRes: any = await this.api.getArticleBySlug(slug);
      const articleData = articleRes.data || articleRes;
      this.article.set(articleData);

      if (articleData?.id) {
        const commentsRes: any = await this.api.getComments(articleData.id);
        this.comments.set(commentsRes.data || commentsRes || []);
      }
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load article.');
    } finally {
      this.loading.set(false);
    }
  }

  async handleAddComment(event: Event) {
    event.preventDefault();
    const currentArticle = this.article();
    if (!this.newComment().trim() || !currentArticle) return;

    if (!this.api.isAuthenticated()) {
      this.showLoginModal.set(true);
      return;
    }

    this.commentLoading.set(true);
    try {
      await this.api.addComment(currentArticle.id, this.newComment());
      this.newComment.set('');
      const commentsRes: any = await this.api.getComments(currentArticle.id);
      this.comments.set(commentsRes.data || commentsRes || []);
    } catch (err: any) {
      alert(err.message || 'Failed to post comment.');
    } finally {
      this.commentLoading.set(false);
    }
  }

  navigateToLogin() {
    this.showLoginModal.set(false);
    this.router.navigate(['/login']);
  }

}
