import { Routes } from '@angular/router';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { VenuesListComponent } from './features/venues/venues-list.component';
import { VenueBookingComponent } from './features/venues/venue-booking.component';

export const routes: Routes = [
  { path: '', redirectTo: 'venues', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'venues', component: VenuesListComponent },
  { path: 'venues/:venueId/book', component: VenueBookingComponent },

  {
    path: 'admin/venues/:venueId/images',
    loadComponent: () =>
      import('./features/admin/venue-images-manager.component').then(
        (m) => m.VenueImagesManagerComponent
      )
  },

  { path: '**', redirectTo: 'venues' }
];
