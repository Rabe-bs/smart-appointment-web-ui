import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  styles: [`
    .auth-shell {
      min-height: 75vh;
      display: grid;
      place-items: center;
      padding: 1.5rem;
      background: #f8fafc;
    }
    .auth-card {
      width: 100%;
      max-width: 420px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 1.75rem;
      box-shadow: 0 10px 25px rgba(15, 23, 42, 0.06);
      display: flex;
      flex-direction: column;
      gap: 1.1rem;
    }
    .auth-header h2 {
      margin: 0 0 0.25rem;
      font-size: 1.45rem;
      color: #0f172a;
    }
    .auth-header p {
      margin: 0;
      color: #64748b;
      font-size: 0.92rem;
    }
    form {
      display: flex;
      flex-direction: column;
      gap: 0.9rem;
    }
    .field {
      display: flex;
      flex-direction: column;
      gap: 0.35rem;
    }
    label {
      font-size: 0.9rem;
      font-weight: 600;
      color: #1e293b;
    }
    .input-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }
    input {
      width: 100%;
      padding: 0.65rem 0.75rem;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      font-size: 0.95rem;
      text-align: right;
      outline: none;
      transition: border-color 0.15s ease, box-shadow 0.15s ease;
    }
    input:focus {
      border-color: #0f172a;
      box-shadow: 0 0 0 3px rgba(15, 23, 42, 0.08);
    }
    .toggle-btn {
      position: absolute;
      left: 0.5rem;
      background: transparent;
      border: none;
      color: #475569;
      font-size: 0.82rem;
      cursor: pointer;
      padding: 0.25rem 0.4rem;
    }
    .submit-btn {
      margin-top: 0.25rem;
      padding: 0.72rem 1rem;
      border: none;
      border-radius: 8px;
      background: #0f172a;
      color: #ffffff;
      font-size: 0.98rem;
      font-weight: 600;
      cursor: pointer;
    }
    .submit-btn:disabled {
      opacity: 0.65;
      cursor: not-allowed;
    }
    .error {
      margin: 0;
      padding: 0.65rem 0.8rem;
      border-radius: 8px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #b91c1c;
      font-size: 0.9rem;
    }
    .footer-links {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 0.5rem;
      font-size: 0.9rem;
      border-top: 1px solid #f1f5f9;
      padding-top: 0.9rem;
    }
    a {
      color: #0f172a;
      font-weight: 600;
      text-decoration: none;
    }
    a:hover {
      text-decoration: underline;
    }
  `],
  template: `
    <section dir="rtl" class="auth-shell">
      <div class="auth-card">
        <div class="auth-header">
          <h2>تسجيل الدخول</h2>
          <p>أدخل بيانات حسابك للمتابعة</p>
        </div>

        <form (ngSubmit)="submit()" novalidate>
          <div class="field">
            <label for="login-email">البريد الإلكتروني</label>
            <input
              id="login-email"
              name="email"
              type="email"
              [(ngModel)]="email"
              autocomplete="email"
              placeholder="name@example.com"
              required
            />
          </div>

          <div class="field">
            <label for="login-password">كلمة المرور</label>
            <div class="input-wrap">
              <input
                id="login-password"
                name="password"
                [type]="showPassword() ? 'text' : 'password'"
                [(ngModel)]="password"
                autocomplete="current-password"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                class="toggle-btn"
                (click)="showPassword.set(!showPassword())"
              >
                {{ showPassword() ? 'إخفاء' : 'إظهار' }}
              </button>
            </div>
          </div>

          <button type="submit" class="submit-btn" [disabled]="loading()">
            {{ loading() ? 'جاري الدخول...' : 'دخول' }}
          </button>
        </form>

        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }

        <div class="footer-links">
          <span>ليس لديك حساب؟ <a routerLink="/register">إنشاء حساب</a></span>
          <a routerLink="/venues">العودة إلى الأماكن</a>
        </div>
      </div>
    </section>
  `
})
export class LoginComponent {
  email = '';
  password = '';

  readonly loading = signal(false);
  readonly showPassword = signal(false);
  readonly error = signal<string | null>(null);

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router,
    private readonly route: ActivatedRoute
  ) {}

  submit(): void {
    const normalizedEmail = this.email.trim().toLowerCase();
    if (!normalizedEmail || !this.password) {
      this.error.set('يرجى إدخال البريد الإلكتروني وكلمة المرور.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.auth.login({ email: normalizedEmail, password: this.password }).subscribe({
      next: () => {
        this.loading.set(false);
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        if (returnUrl) {
          this.router.navigateByUrl(returnUrl);
          return;
        }
        const target = this.auth.role()?.toLowerCase() === 'admin' ? '/admin' : '/venues';
        this.router.navigate([target]);
      },
      error: (err) => {
        this.loading.set(false);
        if (err?.status === 0) {
          this.error.set('تعذر الاتصال بالخادم. تأكد من تشغيل الـ API وإعدادات CORS.');
          return;
        }
        this.error.set(err?.error?.message ?? 'البريد الإلكتروني أو كلمة المرور غير صحيحة.');
      }
    });
  }
}
