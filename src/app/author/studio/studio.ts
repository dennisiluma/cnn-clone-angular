import { Component, signal, inject, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { QuillModule } from 'ngx-quill';
import { Api } from '../../service/api';


interface Category {
  id: number;
  name: string;
}



@Component({
  selector: 'app-studio',
  imports: [CommonModule, FormsModule, QuillModule],
  templateUrl: './studio.html',
  styleUrl: './studio.css',
})
export class Studio {


  private api = inject(Api);
  private router = inject(Router);
  private route = inject(ActivatedRoute);


  @ViewChild('inlineImageInput') inlineImageInputRef!: ElementRef<HTMLInputElement>;


  categories = signal<Category[]>([]);

  title = signal('');
  categoryId = signal<number | ''>('');
  coverImageFile = signal<File | null>(null);
  coverImagePreview = signal('');
  loading = signal(false);
  fetching = signal(false);
  editId = signal<string | null>(null);
  htmlContent = signal('<p>Start writing your story here...</p>');

  statusMessage = signal<{ text: string; isError: boolean } | null>(null);

  showNotification(text: string, isError = false) {
    this.statusMessage.set({ text, isError });
    setTimeout(() => this.statusMessage.set(null), 5000);
  }

  ngOnInit() {
    if (!this.api.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    this.api.getAllCategories()
      .then((res: any) => this.categories.set(res.data || res || []))
      .catch((err) => console.error('Failed to load categories', err));

    this.route.queryParams.subscribe(params => {
      const id = params['id'];
      if (id) {
        this.editId.set(id);
        this.fetching.set(true);
        this.api.getMyArticles()
          .then((res: any) => {
            const list = res.data || res || [];
            const current = list.find((a: any) => a.id.toString() === id);
            if (current) {
              this.title.set(current.title);
              this.categoryId.set(current.categoryId || '');
              this.coverImagePreview.set(current.coverImageUrl || '');
              if (current.content) {
                this.htmlContent.set(current.content);
              }
            }
          })
          .catch((err) => console.error('Failed to load article for editing', err))
          .finally(() => this.fetching.set(false));
      }
    });
  }

  triggerInlineImageUpload() {
    this.inlineImageInputRef?.nativeElement.click();
  }

  async handleInlineImageUpload(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    try {
      this.showNotification('Optimizing image for web...');
      const res: any = await this.api.uploadInlineImage(file);
      const imageUrl = res.data?.url || res.url;

      if (imageUrl) {
        this.htmlContent.update(content => `${content}<p><img src="${encodeURI(imageUrl)}" alt="Inline Image" /></p>`);
        this.showNotification('Inline image inserted successfully.');
      }
    } catch (err: any) {
      this.showNotification(err.message || 'Failed to upload inline image.', true);
    }
  }

  handleCoverImageChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.coverImageFile.set(file);
      this.coverImagePreview.set(URL.createObjectURL(file));
    }
  }

  async handleSubmit(event: Event) {
    event.preventDefault();
    if (!this.title().trim() || !this.categoryId()) {
      this.showNotification('Please fill in the title, select a category, and write content.', true);
      return;
    }

    this.loading.set(true);
    const formData = new FormData();
    formData.append('title', this.title());
    formData.append('content', this.htmlContent());
    formData.append('categoryId', this.categoryId().toString());

    const coverFile = this.coverImageFile();
    if (coverFile) {
      formData.append('coverImage', coverFile);
    }

    try {
      const currentEditId = this.editId();
      if (currentEditId) {
        await this.api.updateArticle(Number(currentEditId), formData);
        this.showNotification('Article updated successfully!');
      } else {
        await this.api.createArticle(formData);
        this.showNotification('Article submitted successfully for editorial review!');
      }
      setTimeout(() => this.router.navigate(['/author']), 1500);
    } catch (err: any) {
      this.showNotification(err.message || 'Failed to save article.', true);
    } finally {
      this.loading.set(false);
    }
  }


}
