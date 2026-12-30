export interface AuthResponse {
  token: string;
  userId: string;
  fullName: string;
  email: string;
  role: 'Admin' | 'Customer' | string;
  expiresAtUtc: string;
}

export interface VenueImageDto {
  id: number;
  venueId: number;
  url: string;
  altText?: string | null;
  sortOrder: number;
  isPrimary: boolean;
}

export interface VenueDto {
  id: number;
  name: string;
  description?: string;
  bookingType?: number;
  totalCapacity?: number;
  images?: VenueImageDto[];
}

export interface CheckAvailabilityRequest {
  venueId: number;
  serviceId: number;
  startAt: string;
  guestsCount: number;
}

export interface CreateBookingRequest extends CheckAvailabilityRequest {
  notes?: string;
}
