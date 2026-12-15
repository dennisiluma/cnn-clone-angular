import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { Api } from '../../service/api';

interface SubscriberItem {
  id: number;
  email: string;
  active: boolean;
  createdAt?: string;
}

@Component({
  selector: 'app-subscribers',
  imports: [CommonModule, RouterLink],
  templateUrl: './subscribers.html',
  styleUrl: './subscribers.css',
})
export class Subscribers {

  private api = inject(Api);
  private router = inject(Router);

  subscribers = signal<SubscriberItem[]>([]);
  loading = signal(true);

  statusMessage = signal<{ text: string; isError: boolean } | null>(null);
  subscriberToUnsubscribe = signal<SubscriberItem | null>(null);


    showNotification(text: string, isError = false) {
    this.statusMessage.set({ text, isError });
    setTimeout(() => this.statusMessage.set(null), 5000);
  }

  async ngOnInit() {
    if (!this.api.isAuthenticated() || !this.api.isAdmin()) {
      this.router.navigate(['/login']);
      return;
    }

    await this.fetchSubscribers();
  }

    async fetchSubscribers() {
    this.loading.set(true);
    try {
      const res: any = await this.api.getAllSubscribers();
      this.subscribers.set(res.data || res || []);
    } catch (err: any) {
      this.showNotification(err.message || 'Failed to load newsletter subscribers.', true);
    } finally {
      this.loading.set(false);
    }
  }

    handleUnsubscribeClick(sub: SubscriberItem) {
    this.subscriberToUnsubscribe.set(sub);
  }

  async handleConfirmUnsubscribe() {
    const target = this.subscriberToUnsubscribe();
    if (!target) return;

    const targetEmail = target.email;
    this.subscriberToUnsubscribe.set(null);

    try {
      await this.api.adminUnsubscribe(targetEmail);
      this.subscribers.update(list => list.filter((s) => s.email !== targetEmail));
      this.showNotification(`Successfully unsubscribed ${targetEmail}.`);
    } catch (err: any) {
      this.showNotification(err.message || 'Failed to unsubscribe user.', true);
    }
  }
}
