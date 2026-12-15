import { Routes } from '@angular/router';
import { Home } from './home/home';
import { Register } from './register/register';
import { Login } from './login/login';
import { ForgotPassword } from './forgot-password/forgot-password';
import { ResetPassword } from './reset-password/reset-password';
import { Profile } from './profile/profile';
import { ArticleDetails } from './article-details/article-details';
import { Articles } from './author/articles/articles';
import { ArticlePreview } from './article-preview/article-preview';
import { Studio } from './author/studio/studio';
import { Dashboard } from './admin/dashboard/dashboard';
import { Analytics } from './admin/analytics/analytics';
import { Users } from './admin/users/users';
import { Subscribers } from './admin/subscribers/subscribers';

import { Notification } from './notification/notification';
import { authGuard, adminGuard, authorGuard } from './guard/api-guard';




export const routes: Routes = [

    // Public Routes
    { path: '', component: Home },
    { path: 'home', component: Home },
    { path: 'register', component: Register },
    { path: 'login', component: Login },
    { path: 'forgot-password', component: ForgotPassword },
    { path: 'reset-password', component: ResetPassword },
    { path: 'articles/:slug', component: ArticleDetails },

    // Authenticated Routes
    { path: 'profile', component: Profile, canActivate: [authGuard] },
    { path: 'notifications', component: Notification, canActivate: [authGuard] },

    // Authot Routes
    { path: 'author', component: Articles, canActivate: [authorGuard] },
    { path: 'articles/preview/:id', component: ArticlePreview, canActivate: [authorGuard] },
    { path: 'author/studio', component: Studio, canActivate: [authorGuard] },

    // Admin Routes
    { path: 'admin', component: Dashboard, canActivate: [adminGuard] },
    { path: 'admin/analytics', component: Analytics, canActivate: [adminGuard] },
    { path: 'admin/users', component: Users, canActivate: [adminGuard] },
    { path: 'admin/subscribers', component: Subscribers, canActivate: [adminGuard] },

    // Fallback Redirect/Routes
    { path: '**', redirectTo: '' }

];
