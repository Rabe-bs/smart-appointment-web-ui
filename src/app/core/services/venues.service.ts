import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { VenueDto, VenueImageDto } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class VenuesService {
  private readonly base = environment.apiBaseUrl;

  constructor(private readonly http: HttpClient) {}

  getVenues(type?: number) {
    let params = new HttpParams();
    if (type !== undefined && type !== null) {
      params = params.set('type', type);
    }
    return this.http.get<VenueDto[]>(`${this.base}/api/Venues`, { params });
  }

  getVenueById(id: number) {
    return this.http.get<VenueDto>(`${this.base}/api/Venues/${id}`);
  }

  uploadVenueImage(
    venueId: number,
    data: { file: File; altText?: string; sortOrder?: number; isPrimary?: boolean }
  ) {
    const formData = new FormData();
    formData.append('File', data.file);
    if (data.altText) formData.append('AltText', data.altText);
    formData.append('SortOrder', String(data.sortOrder ?? 0));
    formData.append('IsPrimary', String(data.isPrimary ?? false));

    return this.http.post<VenueImageDto>(
      `${this.base}/api/admin/venues/${venueId}/images`,
      formData
    );
  }

  setPrimaryImage(venueId: number, imageId: number) {
    return this.http.patch<void>(
      `${this.base}/api/admin/venues/${venueId}/images/${imageId}/primary`,
      {}
    );
  }

  deleteVenueImage(venueId: number, imageId: number) {
    return this.http.delete<void>(
      `${this.base}/api/admin/venues/${venueId}/images/${imageId}`
    );
  }

  resolveImageUrl(relativeUrl?: string | null): string {
    if (!relativeUrl) return '';
    return relativeUrl.startsWith('http') ? relativeUrl : `${this.base}${relativeUrl}`;
  }
}
