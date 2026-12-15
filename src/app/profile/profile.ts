import { Component, signal, inject, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Api } from '../service/api';


interface Article {
  id: number;
  title: string;
  slug: string;
  status: string;
  coverImageUrl?: string;
  categoryName?: string;
  createdAt?: string;
}

interface UserProfile {
  id: number;
  username: string;
  email: string;
  profilePictureUrl?: string;
  roles: string[];
}




@Component({
  selector: 'app-profile',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {




  private api = inject(Api);
  private router = inject(Router);


  @ViewChild('fileInput') fileInputRef!: ElementRef<HTMLInputElement>;


  profile = signal<UserProfile | null>(null);
  myArticles = signal<Article[]>([]);

  isUserAuthor = signal(false);
  activeTab = signal<'articles' | 'security'>('security');

  oldPassword = signal('');
  newPassword = signal('');
  passwordMessage = signal<{ text: string; isError: boolean }>({ text: '', isError: false });
  passwordLoading = signal(false);

  loading = signal(true);
  uploadingImage = signal(false);
  error = signal('');


  async ngOnInit() {
    if (!this.api.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    const authorCheck = this.api.isAuthor() || this.api.isAdmin();
    this.isUserAuthor.set(authorCheck);
    this.activeTab.set(authorCheck ? 'articles' : 'security');

    await this.fetchUserData();
  }

  async fetchUserData() {
    this.loading.set(true);
    this.error.set('');
    try {
      const profileRes: any = await this.api.getMyProfile();
      const profileData = profileRes.data || profileRes;
      this.profile.set(profileData);

      if (this.isUserAuthor()) {
        const articlesRes: any = await this.api.getMyArticles().catch(() => ({ data: [] }));
        this.myArticles.set(articlesRes.data || articlesRes || []);
      }
    } catch (err: any) {
      this.error.set(err.message || 'Failed to load profile data.');
    } finally {
      this.loading.set(false);
    }
  }

  triggerFileInput() {
    this.fileInputRef?.nativeElement.click();
  }

  async handleFileChange(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    this.uploadingImage.set(true);
    try {
      await this.api.uploadProfilePicture(file);
      const profileRes: any = await this.api.getMyProfile();
      this.profile.set(profileRes.data || profileRes);
    } catch (err: any) {
      alert(err.message || 'Failed to upload profile picture.');
    } finally {
      this.uploadingImage.set(false);
    }
  }

  async handlePasswordChange(event: Event) {
    event.preventDefault();
    if (!this.oldPassword() || !this.newPassword()) return;

    this.passwordLoading.set(true);
    this.passwordMessage.set({ text: '', isError: false });

    try {
      await this.api.changePassword({ oldPassword: this.oldPassword(), newPassword: this.newPassword() });
      this.passwordMessage.set({ text: 'Password changed successfully!', isError: false });
      this.oldPassword.set('');
      this.newPassword.set('');
    } catch (err: any) {
      this.passwordMessage.set({ text: err.message || 'Failed to change password.', isError: true });
    } finally {
      this.passwordLoading.set(false);
    }
  }


}
