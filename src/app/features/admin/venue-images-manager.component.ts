import { Component, ElementRef, Input, OnInit, ViewChild, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, combineLatest, EMPTY } from 'rxjs';
import { VenuesService } from '../../core/services/venues.service';
import { VenueImageDto } from '../../core/models/api.models';

@Component({
  selector: 'app-venue-images-manager',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  styles: [`
    .images-manager {
      direction: rtl;
      padding: 1.5rem;
      max-width: 1000px;
      margin: 0 auto;
    }
    .header-bar {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
      flex-wrap: wrap;
    }
    .header-bar h3 {
      margin: 0;
      font-size: 1.25rem;
    }
    .btn-link {
      display: inline-flex;
      align-items: center;
      padding: 0.42rem 0.78rem;
      border-radius: 6px;
      border: 1px solid #d1d5db;
      background: #fff;
      color: #111827;
      text-decoration: none;
      font-size: 0.88rem;
    }
    .btn-link:hover {
      background: #f3f4f6;
    }
    .upload-form {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      align-items: center;
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      padding: 1rem;
      background: #fafafa;
      margin-bottom: 1rem;
    }
    .upload-form input[type="text"],
    .upload-form input[type="number"] {
      padding: 0.45rem 0.65rem;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      background: #fff;
    }
    .upload-form input[type="number"] {
      width: 100px;
    }
    .checkbox-label {
      display: inline-flex;
      align-items: center;
      gap: 0.35rem;
      font-size: 0.92rem;
    }
    .info {
      margin: 0 0 1rem;
      padding: 0.7rem 0.95rem;
      border-radius: 8px;
      font-size: 0.92rem;
    }
    .info-ok {
      color: #166534;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
    }
    .info-err {
      color: #991b1b;
      background: #fef2f2;
      border: 1px solid #fecaca;
    }
    .gallery {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 1rem;
    }
    .item {
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      padding: 0.65rem;
      background: #fff;
      display: flex;
      flex-direction: column;
      gap: 0.6rem;
    }
    .item img {
      width: 100%;
      height: 150px;
      object-fit: cover;
      border-radius: 8px;
    }
    .actions {
      display: flex;
      gap: 0.45rem;
      flex-wrap: wrap;
      align-items: center;
    }
    .badge {
      background: #111827;
      color: #fff;
      font-size: 0.78rem;
      padding: 0.25rem 0.55rem;
      border-radius: 999px;
    }
    button {
      padding: 0.42rem 0.75rem;
      border-radius: 6px;
      border: 1px solid #d1d5db;
      background: #fff;
      color: #111827;
      cursor: pointer;
      font-size: 0.88rem;
    }
    button:hover:not(:disabled) {
      background: #f3f4f6;
    }
    button:disabled {
      opacity: 0.55;
      cursor: not-allowed;
    }
    .btn-primary {
      background: #111827;
      color: #fff;
      border-color: #111827;
    }
    .btn-primary:hover:not(:disabled) {
      background: #1f2937;
    }
    .btn-danger {
      color: #b91c1c;
      border-color: #fecaca;
      background: #fef2f2;
    }
    .btn-danger:hover:not(:disabled) {
      background: #fee2e2;
    }
  `],
  template: `
    <section class="images-manager">
      <div class="header-bar">
        <h3>إدارة صور المكان</h3>
        <a routerLink="/venues" class="btn-link">الأماكن</a>
      </div>

      <form (ngSubmit)="upload()" class="upload-form">
        <input
          #fileInput
          type="file"
          accept="image/*"
          (change)="onFileChange($event)"
          required
        />
        <input
          type="text"
          name="altText"
          [(ngModel)]="altText"
          placeholder="نص بديل (Alt)"
        />
        <input
          type="number"
          name="sortOrder"
          [(ngModel)]="sortOrder"
          placeholder="الترتيب"
        />
        <label class="checkbox-label">
          <input type="checkbox" name="isPrimary" [(ngModel)]="isPrimary" />
          صورة رئيسية
        </label>
        <button
          type="submit"
          class="btn-primary"
          [disabled]="!selectedFile || busy()"
        >
          {{ busy() ? 'جاري الرفع...' : 'رفع الصورة' }}
        </button>
      </form>

      @if (message(); as msg) {
        <p class="info" [class.info-err]="isError()" [class.info-ok]="!isError()">
          {{ msg }}
        </p>
      }

      @if (loading()) {
        <p>جاري تحميل الصور...</p>
      } @else if (images().length === 0) {
        <p>لا توجد صور مضافة لهذا المكان حالياً.</p>
      } @else {
        <div class="gallery">
          @for (img of images(); track img.id) {
            <div class="item">
              <img
                [src]="venuesService.resolveImageUrl(img.url)"
                [alt]="img.altText || 'venue image'"
              />
              <div class="actions">
                @if (img.isPrimary) {
                  <span class="badge">رئيسية</span>
                } @else {
                  <button
                    type="button"
                    [disabled]="busy()"
                    (click)="makePrimary(img.id)"
                  >
                    تعيين كرئيسية
                  </button>
                }
                <button
                  type="button"
                  class="btn-danger"
                  [disabled]="busy()"
                  (click)="remove(img.id)"
                >
                  حذف
                </button>
              </div>
            </div>
          }
        </div>
      }
    </section>
  `
})
export class VenueImagesManagerComponent implements OnInit {
  @Input({ required: true })
  set venueId(value: number | string) {
    const parsed = Number(value);
    this._venueId = Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }
  get venueId(): number {
    return this._venueId;
  }

  @ViewChild('fileInput') fileInput?: ElementRef<HTMLInputElement>;

  private _venueId = 0;

  readonly images = signal<VenueImageDto[]>([]);
  readonly loading = signal(false);
  readonly busy = signal(false);
  readonly message = signal<string | null>(null);
  readonly isError = signal(false);

  selectedFile: File | null = null;
  altText = '';
  sortOrder = 0;
  isPrimary = false;

  constructor(
    public readonly venuesService: VenuesService,
    private readonly route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    combineLatest([this.route.paramMap, this.route.parent?.paramMap ?? []]).subscribe(
      ([params, parentParams]) => {
        const raw =
          this._venueId ||
          params.get('venueId') ||
          params.get('id') ||
          parentParams?.get('venueId') ||
          parentParams?.get('id');

        const parsed = Number(raw);
        if (Number.isFinite(parsed) && parsed > 0) {
          this._venueId = parsed;
          this.message.set(null);
          this.loadVenueImages();
        } else {
          this._venueId = 0;
          this.setMessage('معرّف المكان غير صالح. تأكد من الرابط أو اسم البارامتر.', true);
        }
      }
    );
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.selectedFile = input.files?.[0] ?? null;
  }

  loadVenueImages(): void {
    if (!this._venueId) {
      this.setMessage('معرّف المكان غير صالح.', true);
      return;
    }

    this.loading.set(true);
    this.venuesService
      .getVenueById(this._venueId)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          this.loading.set(false);
          this.handleHttpError(err, 'تعذر تحميل صور المكان.');
          return EMPTY;
        })
      )
      .subscribe({
        next: (venue) => {
          this.images.set(venue.images ?? []);
          this.loading.set(false);
        }
      });
  }

  upload(): void {
    if (!this._venueId) {
      this.setMessage('لا يمكن الرفع لأن معرّف المكان غير صالح (0).', true);
      return;
    }

    if (!this.selectedFile) {
      this.setMessage('اختر صورة أولاً.', true);
      return;
    }

    this.busy.set(true);
    this.message.set(null);

    this.venuesService
      .uploadVenueImage(this._venueId, {
        file: this.selectedFile,
        altText: this.altText.trim() || undefined,
        sortOrder: Number(this.sortOrder) || 0,
        isPrimary: this.isPrimary
      })
      .pipe(
        catchError((err: HttpErrorResponse) => {
          this.busy.set(false);
          this.handleHttpError(err, 'فشل رفع الصورة.');
          return EMPTY;
        })
      )
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.resetForm();
          this.setMessage('تم رفع الصورة بنجاح.', false);
          this.loadVenueImages();
        }
      });
  }

  makePrimary(imageId: number): void {
    if (!this._venueId) return;

    this.busy.set(true);
    this.message.set(null);

    this.venuesService
      .setPrimaryImage(this._venueId, imageId)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          this.busy.set(false);
          this.handleHttpError(err, 'تعذر تعيين الصورة كرئيسية.');
          return EMPTY;
        })
      )
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.setMessage('تم تحديث الصورة الرئيسية.', false);
          this.loadVenueImages();
        }
      });
  }

  remove(imageId: number): void {
    if (!this._venueId) return;

    this.busy.set(true);
    this.message.set(null);

    this.venuesService
      .deleteVenueImage(this._venueId, imageId)
      .pipe(
        catchError((err: HttpErrorResponse) => {
          this.busy.set(false);
          this.handleHttpError(err, 'تعذر حذف الصورة.');
          return EMPTY;
        })
      )
      .subscribe({
        next: () => {
          this.busy.set(false);
          this.images.update((list) => list.filter((img) => img.id !== imageId));
          this.setMessage('تم حذف الصورة.', false);
        }
      });
  }

  private resetForm(): void {
    this.selectedFile = null;
    this.altText = '';
    this.sortOrder = 0;
    this.isPrimary = false;

    if (this.fileInput) {
      this.fileInput.nativeElement.value = '';
    }
  }

  private setMessage(text: string, isError: boolean): void {
    this.message.set(text);
    this.isError.set(isError);
  }

  private handleHttpError(err: HttpErrorResponse, fallback: string): void {
    if (err.status === 403) {
      this.setMessage('ليس لديك صلاحية التعديل على هذا المكان.', true);
      return;
    }

    if (err.status === 401) {
      this.setMessage('يجب تسجيل الدخول أولاً.', true);
      return;
    }

    const body = err.error as { message?: string } | string | null;
    const serverMessage = typeof body === 'string' ? body : body?.message;
    this.setMessage(serverMessage || fallback, true);
  }
}
