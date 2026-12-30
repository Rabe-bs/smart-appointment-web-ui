import { Component, Input, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';

@Component({
  selector: 'app-venue-booking',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <section style="max-width:600px;margin:2rem auto;padding:1.5rem;border:1px solid #e5e7eb;border-radius:10px;direction:rtl;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;">
        <h3>حجز موعد (مكان #{{ venueId }})</h3>
        <a routerLink="/venues">رجوع للأماكن</a>
      </div>

      <form (ngSubmit)="submitBooking()">
        <div style="margin-bottom:0.9rem;">
          <label>التاريخ والوقت</label><br />
          <input type="datetime-local" name="dateTime" [(ngModel)]="dateTime" required />
        </div>
        <div style="margin-bottom:0.9rem;">
          <label>ملاحظات</label><br />
          <textarea name="notes" rows="3" [(ngModel)]="notes"></textarea>
        </div>
        <button type="submit">تأكيد الحجز</button>
      </form>

      @if (statusMessage(); as msg) {
        <p style="margin-top:1rem;color:#166534;">{{ msg }}</p>
      }
    </section>
  `
})
export class VenueBookingComponent implements OnInit {
  @Input()
  set venueId(value: number | string) {
    const parsed = Number(value);
    this._venueId = Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }
  get venueId(): number {
    return this._venueId;
  }

  private _venueId = 0;
  dateTime = '';
  notes = '';
  readonly statusMessage = signal<string | null>(null);

  constructor(private readonly route: ActivatedRoute) {}

  ngOnInit(): void {
    const paramId = this.route.snapshot.paramMap.get('venueId') ?? this.route.snapshot.paramMap.get('id');
    const parsed = Number(paramId);
    if (!this._venueId && Number.isFinite(parsed) && parsed > 0) {
      this._venueId = parsed;
    }
  }

  submitBooking(): void {
    if (!this._venueId) {
      this.statusMessage.set('معرّف المكان غير صالح.');
      return;
    }
    this.statusMessage.set('تم تجهيز طلب الحجز للمكان #' + this._venueId + ' (اربطه بالـ API).');
  }
}
