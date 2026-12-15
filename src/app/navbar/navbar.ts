import { Component, OnInit, OnDestroy, inject, NgZone } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, NavigationEnd } from '@angular/router';
import { CommonModule } from '@angular/common';
import { filter } from 'rxjs';
import { Api } from '../service/api';


interface Category {
  id: number;
  name: string;
}


@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {

  private api = inject(Api);
  private router = inject(Router);
  private zone = inject(NgZone);


  categories: Category[] = [];

  isAuth = false;
  isAdmin = false;
  isAuthor = false;
  mobileMenuOpen = false;

  unreadCount = 0;


  private authChangeListener = () => {
    this.zone.run(() => this.checkAuthStatus());
    this.fetchUnreadCount();
  };

  private notificationsUpdatedListener = () => {
    this.zone.run(() => {
      this.fetchUnreadCount();
    });
  };



  ngOnInit() {
    this.checkAuthStatus();
    if (this.isAuth) {
      this.fetchUnreadCount();
    }

    window.addEventListener('auth-change', this.authChangeListener);
    window.addEventListener('notifications-updated', this.notificationsUpdatedListener);

    this.api.getAllCategories()
      .then((res: any) => {
        if (res?.data) {
          this.zone.run(() => { this.categories = res.data; });
        }
      })
      .catch((err) => console.error("Failed to load categories", err));

    // Close mobile menu automatically on route change
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      this.closeMenu();
    });
  }


  ngOnDestroy() {
    window.removeEventListener('auth-change', this.authChangeListener);
    window.removeEventListener('notifications-updated', this.notificationsUpdatedListener);
  }


  async fetchUnreadCount() {
    if (!this.api.isAuthenticated()) {
      this.unreadCount = 0;
      return;
    }

    try {
      const res: any = await this.api.getNotifications();
      const list = Array.isArray(res) ? res : (res?.data || []);
      const count = list.filter((item: any) => !item.read).length;
      this.zone.run(() => {
        this.unreadCount = count;
      });
    } catch (err) {
      console.error('Failed to load notification count', err);
    }
  }

  checkAuthStatus() {
    this.isAuth = this.api.isAuthenticated();
    this.isAdmin = this.api.isAdmin();
    this.isAuthor = this.api.isAuthor();
  }

  handleLogout() {
    this.api.logout();
    this.closeMenu();
    this.router.navigate(['/login']);
  }

  toggleMobileMenu() {
    this.mobileMenuOpen = !this.mobileMenuOpen;
  }

  closeMenu() {
    this.mobileMenuOpen = false;
  }


}

