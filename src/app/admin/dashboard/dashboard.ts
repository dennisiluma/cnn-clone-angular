import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Api } from '../../service/api';


interface PendingArticle {
  id: number;
  title: string;
  slug: string;
  authorUsername: string;
  categoryName?: string;
  createdAt?: string;
}

interface Category {
  id: number;
  name: string;
}



@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {


  private api = inject(Api);
  private router = inject(Router);

  pendingArticles = signal<PendingArticle[]>([]);
  categories = signal<Category[]>([]);


  // Category Form State
  editingCategoryId = signal<number | null>(null);
  categoryNameInput = signal('');

  loading = signal(true);
  statusMessage = signal<{ text: string; isError: boolean } | null>(null);

  showNotification(text: string, isError = false) {
    this.statusMessage.set({ text, isError });
    setTimeout(() => this.statusMessage.set(null), 5000);
  }


  async ngOnInit() {
    if (!this.api.isAuthenticated() || !this.api.isAdmin()) {
      this.router.navigate(['/login']);
      return;
    }

    await this.fetchHomeData();
  }

  async fetchHomeData() {
    this.loading.set(true);
    try {
      const [articlesRes, categoriesRes]: [any, any] = await Promise.all([
        this.api.getPendingArticles(),
        this.api.getAllCategories()
      ]);

      this.pendingArticles.set(articlesRes.data || articlesRes || []);
      this.categories.set(categoriesRes.data || categoriesRes || []);
    } catch (err: any) {
      this.showNotification(err.message || 'Failed to load admin dashboard data.', true);
    } finally {
      this.loading.set(false);
    }
  }


  async handleApproveArticle(id: number) {
    try {
      await this.api.approveArticle(id);
      this.showNotification('Article approved and published successfully!');
      this.pendingArticles.update(list => list.filter((a) => a.id !== id));
    } catch (err: any) {
      this.showNotification(err.message || 'Failed to approve article.', true);
    }
  }


  async handleCategorySubmit(event: Event) {
    event.preventDefault();
    if (!this.categoryNameInput().trim()) return;

    try {
      const editId = this.editingCategoryId();
      if (editId !== null) {
        await this.api.createOrUpdateCategory({ id: editId, name: this.categoryNameInput() });
        this.showNotification('Category updated successfully!');
      } else {
        await this.api.createOrUpdateCategory({ name: this.categoryNameInput() });
        this.showNotification('Category created successfully!');
      }

      this.categoryNameInput.set('');
      this.editingCategoryId.set(null);

      const res: any = await this.api.getAllCategories();
      this.categories.set(res.data || res || []);
    } catch (err: any) {
      this.showNotification(err.message || 'Failed to save category.', true);
    }
  }


  handleEditCategoryClick(cat: Category) {
    this.editingCategoryId.set(cat.id);
    this.categoryNameInput.set(cat.name);
  }

  handleCancelCategoryEdit() {
    this.editingCategoryId.set(null);
    this.categoryNameInput.set('');
  }

  async handleDeleteCategory(id: number) {
    if (!confirm('Are you sure you want to delete this category?')) return;
    try {
      await this.api.deleteCategory(id);
      this.showNotification('Category deleted successfully!');
      this.categories.update(list => list.filter((c) => c.id !== id));
    } catch (err: any) {
      this.showNotification(err.message || 'Failed to delete category.', true);
    }
  }


}
