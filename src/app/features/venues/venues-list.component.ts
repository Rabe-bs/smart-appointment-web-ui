import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { VenuesService } from '../../core/services/venues.service';
import { AuthService } from '../../core/services/auth.service';
import { VenueDto } from '../../core/models/api.models';

@Component({
  selector: 'app-venues-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  styles: [`
    .page {
      padding: 1.5rem;
      max-width: 1200px;
      margin: 0 auto;
    }
    .topbar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1.5rem;
      padding-bottom: 0.75rem;
      border-bottom: 1px solid #e5e7eb;
      flex-wrap: wrap;
    }
    .topbar h1 {
      margin: 0;
      font-size: 1.5rem;
    }
    .nav {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex-wrap: wrap;
    }
    .user-badge {
      font-size: 0.9rem;
      color: #374151;
      background: #f3f4f6;
      padding: 0.35rem 0.65rem;
      border-radius: 999px;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1.25rem;
    }
    .card {
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      padding: 1rem;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
      background: #fff;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
    }
    .card img,
    .placeholder {
      width: 100%;
      height: 175px;
      object-fit: cover;
      border-radius: 8px;
    }
    .placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f3f4f6;
      color: #6b7280;
      font-size: 0.9rem;
    }
    .card h3 {
      margin: 0.15rem 0 0;
      font-size: 1.1rem;
    }
    .desc {
      margin: 0;
      color: #4b5563;
      font-size: 0.92rem;
      line-height: 1.5;
    }
    .actions {
      margin-top: auto;
      padding-top: 0.5rem;
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }
    .btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0.45rem 0.8rem;
      border-radius: 6px;
      border: 1px solid #d1d5db;
      background: #fff;
      color: #111827;
      text-decoration: none;
      font-size: 0.88rem;
      cursor: pointer;
    }
    .btn:hover {
      background: #f9fafb;
    }
    .btn-primary {
      background: #111827;
      color: #fff;
      border-color: #111827;
    }
    .btn-primary:hover {
      background: #1f2937;
    }
    .error {
      color: #b91c1c;
      background: #fef2f2;
      border: 1px solid #fecaca;
      padding: 0.75rem 1rem;
      border-radius: 8px;
    }
  `],
  template: `
    <div dir="rtl" class="page">
      <header class="topbar">
        <h1>الأماكن</h1>
        <div class="nav">
          @if (auth.isAuthenticated()) {
            <span class="user-badge">
              {{ auth.user()?.fullName }} ({{ auth.role() }})
            </span>
            <button type="button" class="btn" (click)="auth.logout()">خروج</button>
          } @else {
            <a routerLink="/login" class="btn">تسجيل الدخول</a>
            <a routerLink="/register" class="btn btn-primary">إنشاء حساب</a>
          }
        </div>
      </header>

      @if (loading()) {
        <p>جاري تحميل الأماكن...</p>
      } @else if (error()) {
        <p class="error">{{ error() }}</p>
      } @else {
        <div class="grid">
          @for (venue of venues(); track venue.id) {
            <article class="card">
              @if (primaryImage(venue); as imgUrl) {
                <img [src]="imgUrl" [alt]="venue.name" />
              } @else {
                <div class="placeholder">لا توجد صورة</div>
              }

              <h3>{{ venue.name }}</h3>
              <p class="desc">{{ venue.description || 'بدون وصف' }}</p>

              <div class="actions">
                @if (canManageVenue(venue)) {
                  <a
                    [routerLink]="['/admin/venues', venue.id, 'images']"
                    class="btn btn-primary"
                  >
                    إدارة الصور والوصف
                  </a>
                }

                @if (auth.isAuthenticated()) {
                  <a
                    [routerLink]="['/venues', venue.id, 'book']"
                    class="btn"
                  >
                    احجز الآن
                  </a>
                } @else {
                  <a
                    routerLink="/login"
                    [queryParams]="{ returnUrl: '/venues/' + venue.id + '/book' }"
                    class="btn btn-primary"
                  >
                    سجّل دخولك للحجز
                  </a>
                }
              </div>
            </article>
          } @empty {
            <p>لا توجد أماكن متاحة.</p>
          }
        </div>
      }
    </div>
  `
})
export class VenuesListComponent implements OnInit {
  readonly venues = signal<VenueDto[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly isAdmin = computed(() => this.auth.role()?.toLowerCase() === 'admin');

  constructor(
    private readonly venuesService: VenuesService,
    public readonly auth: AuthService
  ) {}

  ngOnInit(): void {
    this.loading.set(true);
    this.error.set(null);

    this.venuesService.getVenues().subscribe({
      next: (list) => {
        this.venues.set(list ?? []);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('تعذر جلب الأماكن من الخادم.');
        this.loading.set(false);
      }
    });
  }

  canManageVenue(venue: VenueDto): boolean {
    if (!this.auth.isAuthenticated() || !this.isAdmin()) {
      return false;
    }

    const currentUserId = this.auth.user()?.userId?.trim().toLowerCase();
    const record = venue as VenueDto & {
      adminUserId?: string | null;
      ownerId?: string | null;
      userId?: string | null;
    };
    const ownerId = (record.adminUserId ?? record.ownerId ?? record.userId)
      ?.trim()
      .toLowerCase();

    // إذا لم يُرسل الـ API معرّف المالك في الـ DTO نسمح للأدمن بالوصول والـ Backend يحمي بـ 403
    if (!ownerId) {
      return true;
    }

    return Boolean(currentUserId && currentUserId === ownerId);
  }

  primaryImage(venue: VenueDto): string {
    const imgs = venue.images ?? [];
    const primary = imgs.find((i) => i.isPrimary) ?? imgs[0];
    return this.venuesService.resolveImageUrl(primary?.url);
  }
}
