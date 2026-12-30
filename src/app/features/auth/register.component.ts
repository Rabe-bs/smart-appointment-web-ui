import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-register',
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
      max-width: 440px;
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
      gap: 0.85rem;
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
          <h2>إنشاء حساب جديد</h2>
          <p>سجّل بياناتك لبدء حجز المواعيد</p>
        </div>

        <form (ngSubmit)="submit()" novalidate>
          <div class="field">
            <label for="reg-name">الاسم الكامل</label>
            <input
              id="reg-name"
              name="fullName"
              type="text"
              [(ngModel)]="fullName"
              autocomplete="name"
              placeholder="الاسم الثلاثي"
              required
            />
          </div>

          <div class="field">
            <label for="reg-email">البريد الإلكتروني</label>
            <input
              id="reg-email"
              name="email"
              type="email"
              [(ngModel)]="email"
              autocomplete="email"
              placeholder="name@example.com"
              required
            />
          </div>

          <div class="field">
            <label for="reg-phone">رقم الجوال (اختياري)</label>
            <input
              id="reg-phone"
              name="phoneNumber"
              type="tel"
              [(ngModel)]="phoneNumber"
              autocomplete="tel"
              placeholder="05xxxxxxxx"
            />
          </div>

          <div class="field">
            <label for="reg-password">كلمة المرور</label>
            <div class="input-wrap">
              <input
                id="reg-password"
                name="password"
                [type]="showPassword() ? 'text' : 'password'"
                [(ngModel)]="password"
                autocomplete="new-password"
                placeholder="6 أحرف على الأقل"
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

          <div class="field">
            <label for="reg-confirm">تأكيد كلمة المرور</label>
            <input
              id="reg-confirm"
              name="confirmPassword"
              [type]="showPassword() ? 'text' : 'password'"
              [(ngModel)]="confirmPassword"
              autocomplete="new-password"
              placeholder="أعد كتابة كلمة المرور"
              required
            />
          </div>

          <button type="submit" class="submit-btn" [disabled]="loading()">
            {{ loading() ? 'جاري إنشاء الحساب...' : 'إنشاء حساب' }}
          </button>
        </form>

        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }

        <div class="footer-links">
          <span>لديك حساب بالفعل؟ <a routerLink="/login">تسجيل الدخول</a></span>
          <a routerLink="/venues">العودة إلى الأماكن</a>
        </div>
      </div>
    </section>
  `
})
export class RegisterComponent {
  fullName = '';
  email = '';
  phoneNumber = '';
  password = '';
  confirmPassword = '';

  readonly loading = signal(false);
  readonly showPassword = signal(false);
  readonly error = signal<string | null>(null);

  constructor(
    private readonly auth: AuthService,
    private readonly router: Router
  ) {}

  submit(): void {
    const trimmedName = this.fullName.trim();
    const normalizedEmail = this.email.trim().toLowerCase();

    if (!trimmedName || !normalizedEmail || !this.password) {
      this.error.set('يرجى تعبئة الاسم الكامل والبريد الإلكتروني وكلمة المرور.');
      return;
    }

    if (this.password.length < 6) {
      this.error.set('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
      return;
    }

    if (this.password !== this.confirmPassword) {
      this.error.set('تأكيد كلمة المرور غير مطابق.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);

    this.auth.register({
      fullName: trimmedName,
      email: normalizedEmail,
      phoneNumber: this.phoneNumber.trim() || undefined,
      password: this.password
    }).subscribe({
      next: () => {
        this.loading.set(false);
        const target = this.auth.role()?.toLowerCase() === 'admin' ? '/admin' : '/venues';
        this.router.navigate([target]);
      },
      error: (err) => {
        this.loading.set(false);
        if (err?.status === 0) {
          this.error.set('تعذر الاتصال بالخادم. تأكد من تشغيل الـ API وإعدادات CORS.');
          return;
        }
        if (err?.status === 409) {
          this.error.set('هذا البريد الإلكتروني مسجل مسبقاً.');
          return;
        }
        this.error.set(err?.error?.message ?? 'تعذر إنشاء الحساب.');
      }
    });
  }
}
