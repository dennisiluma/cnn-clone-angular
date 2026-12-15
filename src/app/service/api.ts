import { HttpClient, HttpHeaders } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { firstValueFrom, Observable } from 'rxjs';
import Cookies from 'js-cookie';



@Injectable({
  providedIn: 'root',
})
export class Api {

  private http = inject(HttpClient);

  private API_BASE_URL = 'http://localhost:8088/api';


  private async request<T>(endpoint: string, options: { method?: string; headers?: Record<string, string>; body?: any } = {}): Promise<T> {
    const url = `${this.API_BASE_URL}${endpoint}`;
    let headers = new HttpHeaders(options.headers || {});

    if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
      headers = headers.set('Content-Type', 'application/json');
    }

    const requestOptions: any = {
      headers,
      withCredentials: true,
      body: options.body,
    };

    let obs$: Observable<any>;
    const method = (options.method || 'GET').toUpperCase();

    switch (method) {
      case 'POST':
        obs$ = this.http.post<T>(url, options.body, requestOptions);
        break;
      case 'PUT':
        obs$ = this.http.put<T>(url, options.body, requestOptions);
        break;
      case 'PATCH':
        obs$ = this.http.patch<T>(url, options.body, requestOptions);
        break;
      case 'DELETE':
        obs$ = this.http.delete<T>(url, requestOptions);
        break;
      default:
        obs$ = this.http.get<T>(url, requestOptions);
    }

    try {
      return await firstValueFrom(obs$);
    } catch (error: any) {
      const errorMsg = error?.error?.message || error?.message || 'An error occurred while connecting to the server.';
      throw new Error(errorMsg);
    }
  }



  // ==================== 1. AUTHENTICATION ====================
  async register(data: { username: string; email: string; password: string }) {
    return this.request<any>('/auth/register', { method: 'POST', body: data });
  }

  async login(data: { emailOrUsername: string; password: string }) {
    const res: any = await this.request('/auth/login', { method: 'POST', body: data });

    if (res?.data) {
      if (res.data.token) {
        Cookies.set('token', res.data.token, { expires: 7, secure: window.location.protocol === 'https:', sameSite: 'strict' });
      }

      const user = res.data.user || res.data;
      if (user.roles) {
        Cookies.set('user_roles', JSON.stringify(user.roles), { expires: 7 });
      } else if (user.role) {
        Cookies.set('user_roles', JSON.stringify([user.role]), { expires: 7 });
      }

      if (user.username) {
        Cookies.set('username', user.username, { expires: 7 });
      }

      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('auth-change'));
      }
    }
    return res;
  }


  async forgotPassword(email: string) {
    return this.request<any>('/auth/forgot-password', { method: 'POST', body: { email } });
  }

  async resetPassword(data: { code: string; newPassword: string }) {
    return this.request<any>('/auth/reset-password', { method: 'POST', body: data });
  }

  logout() {
    Cookies.remove('token');
    Cookies.remove('user_roles');
    Cookies.remove('username');

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('auth-change'));
    }
  }



  getCurrentUserRoles(): string[] {
    try {
      const roles = Cookies.get('user_roles');
      return roles ? JSON.parse(roles) : [];
    } catch {
      return [];
    }
  }

  isAuthenticated(): boolean {
    return !!Cookies.get('token');
  }

  isAdmin(): boolean {
    const roles = this.getCurrentUserRoles();
    return roles.includes('ADMIN');
  }

  isAuthor(): boolean {
    const roles = this.getCurrentUserRoles();
    return roles.includes('AUTHOR') || roles.includes('ADMIN');
  }

  private getAuthHeader(): Record<string, string> {
    const token = Cookies.get('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }




  // ==================== 2. ARTICLES ====================
  async getPublishedArticles(category?: string, keyword?: string, page = 0, size = 10) {
    let query = `?page=${page}&size=${size}`;
    if (category) query += `&category=${encodeURIComponent(category)}`;
    if (keyword) query += `&keyword=${encodeURIComponent(keyword)}`;
    return this.request<any>(`/articles${query}`);
  }

  async getArticleBySlug(slug: string) {
    return this.request<any>(`/articles/slug/${slug}`);
  }

  async createArticle(formData: FormData) {
    return this.request<any>('/articles', { method: 'POST', headers: this.getAuthHeader(), body: formData });
  }

  async updateArticle(id: number, formData: FormData) {
    return this.request<any>(`/articles/${id}`, { method: 'PUT', headers: this.getAuthHeader(), body: formData });
  }

  async deleteArticle(id: number) {
    return this.request<any>(`/articles/${id}`, { method: 'DELETE', headers: this.getAuthHeader() });
  }

  async approveArticle(id: number) {
    return this.request<any>(`/articles/approve/${id}`, { method: 'PUT', headers: this.getAuthHeader() });
  }

  async uploadInlineImage(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.request<any>('/articles/upload-inline-image', { method: 'POST', headers: this.getAuthHeader(), body: formData });
  }

  async getPendingArticles() {
    return this.request<any>('/articles/pending', { headers: this.getAuthHeader() });
  }

  async getMyArticles() {
    return this.request<any>('/articles/my-articles', { headers: this.getAuthHeader() });
  }

  async previewArticle(id: number) {
    return this.request<any>(`/articles/preview/${id}`, { headers: this.getAuthHeader() });
  }



  // ==================== 3. CATEGORIES ====================
  async getAllCategories() {
    return this.request<any>('/categories');
  }

  async createOrUpdateCategory(data: { id?: number; name: string }) {
    return this.request<any>('/categories', { method: 'POST', headers: { ...this.getAuthHeader() }, body: data });
  }

  async deleteCategory(id: number) {
    return this.request<any>(`/categories/${id}`, { method: 'DELETE', headers: this.getAuthHeader() });
  }



  // ==================== 4. SUBSCRIPTIONS ====================
  async subscribe(email: string) {
    return this.request<any>('/subscriptions/subscribe', { method: 'POST', body: { email } });
  }

  async unsubscribe(email: string) {
    return this.request<any>(`/subscriptions/unsubscribe?email=${encodeURIComponent(email)}`, { method: 'POST' });
  }



  // ==================== 5. COMMENTS ====================
  async getComments(articleId: number) {
    return this.request<any>(`/comments/${articleId}`);
  }

  async addComment(articleId: number, content: string) {
    return this.request<any>(`/comments/${articleId}`, { method: 'POST', headers: { ...this.getAuthHeader() }, body: { content } });
  }

  async deleteComment(articleId: number, commentId: number) {
    return this.request<any>(`/comments/${articleId}/${commentId}`, { method: 'DELETE', headers: this.getAuthHeader() });
  }




  // ==================== 6. USERS & PROFILE ====================
  async uploadProfilePicture(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.request<any>('/users/profile-picture', { method: 'POST', headers: this.getAuthHeader(), body: formData });
  }

  async getMyProfile() {
    return this.request<any>('/users/profile', { headers: this.getAuthHeader() });
  }

  async changePassword(data: { oldPassword: string; newPassword: string }) {
    return this.request<any>('/users/change-password', { method: 'POST', headers: { ...this.getAuthHeader() }, body: data });
  }




  // ==================== 7. ADMIN MANAGEMENT ====================
  async addRoleToUser(identifier: string, role: string) {
    return this.request<any>(`/admin/users/roles?identifier=${encodeURIComponent(identifier)}&role=${encodeURIComponent(role)}`, { method: 'POST', headers: this.getAuthHeader() });
  }

  async removeRoleFromUser(identifier: string, role: string) {
    return this.request<any>(`/admin/users/roles?identifier=${encodeURIComponent(identifier)}&role=${encodeURIComponent(role)}`, { method: 'DELETE', headers: this.getAuthHeader() });
  }

  async getAllUsers(role?: string) {
    const query = role ? `?role=${role}` : '';
    return this.request<any>(`/admin/users/users${query}`, { headers: this.getAuthHeader() });
  }

  async getAllSubscribers() {
    return this.request<any>('/subscriptions/admin/all', { headers: this.getAuthHeader() });
  }

  async adminUnsubscribe(email: string) {
    return this.request<any>(`/subscriptions/unsubscribe?email=${encodeURIComponent(email)}`, { method: 'POST', headers: this.getAuthHeader() });
  }



  // ==================== 8. ANALYTICS ====================
  async getPlatformStats() {
    return this.request<any>('/admin/analytics', { headers: this.getAuthHeader() });
  }


  

  // ==================== 9. NOTIFICATIONS ====================
  async getNotifications() {
    return this.request<any>('/notifications', { headers: this.getAuthHeader() });
  }

  async getUnreadNotificationCount(): Promise<number> {
    try {
      const res: any = await this.request('/notifications/unread-count', { headers: this.getAuthHeader() });
      return typeof res === 'number' ? res : (res?.data ?? 0);
    } catch {
      return 0;
    }
  }

  async markNotificationAsRead(id: number) {
    return this.request<any>(`/notifications/${id}/read`, { method: 'PATCH', headers: this.getAuthHeader() });
  }
}
