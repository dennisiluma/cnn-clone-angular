import { Component, signal, inject, OnInit, OnDestroy } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { Api } from '../service/api';



export interface AppNotification {
  id: any;
  title: string;
  message: string;
  read: boolean;
  targetUrl?: string;
  createdAt?: string;
}



@Component({
  selector: 'app-notification',
  imports: [DatePipe],
  templateUrl: './notification.html',
  styleUrl: './notification.css',
})
export class Notification {

  private api = inject(Api);
  private router = inject(Router);


  notifications = signal<AppNotification[]>([]);
  loading = signal(true);
  error = signal('');



  private authChangeListener = () => {
    void this.fetchNotifications();
  };

  async ngOnInit() {
    if (!this.api.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    window.addEventListener('auth-change', this.authChangeListener);
    await this.fetchNotifications();
  }


  ngOnDestroy() {
    window.removeEventListener('auth-change', this.authChangeListener);
  }

  async fetchNotifications() {
    this.loading.set(true);
    this.error.set('');
    try {
      const res: any = await this.api.getNotifications();
      const data = Array.isArray(res) ? res : (res?.data || []);
      this.notifications.set(data);
    } catch (err: any) {
      this.error.set(err?.message || 'Failed to load notifications.');
    } finally {
      this.loading.set(false);
    }
  }

  async handleNotificationClick(item: AppNotification) {
    if (!item.read) {
      this.notifications.update((list) =>
        list.map((n) => (n.id === item.id ? { ...n, read: true } : n))
      );

      try {
        await this.api.markNotificationAsRead(item.id);
        window.dispatchEvent(new Event('notifications-updated'));
      } catch (err) {
        console.error('Failed to sync read status with backend:', err);
      }
    }

    const targetUrl = item.targetUrl;
    if (!targetUrl || typeof targetUrl !== 'string' || !targetUrl.trim()) {
      return;
    }

    if (targetUrl.includes('/articles/')) {
      const slug = targetUrl.split('/articles/').pop();
      if (slug) {
        this.router.navigate(['/articles', slug]);
      }
    }
  }
}