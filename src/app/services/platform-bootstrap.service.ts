import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface PlatformBootstrapRequest {
  companyName: string;
  companyAddress: string;
  firstName: string;
  userNumber: string;
  email?: string;
  password: string;
  confirmPassword: string;
}

export interface PlatformBootstrapResponse {
  status: 201;
  data: {
    companyMasterID: number;
    userMasterID: number;
  };
}

@Injectable({
  providedIn: 'root',
})
export class PlatformBootstrapService {
  private readonly endpoint = `${environment.apiUrl}platform-bootstrap/v1/complete`;

  constructor(private http: HttpClient) {}

  complete(
    request: PlatformBootstrapRequest,
    activationSecret: string,
  ): Observable<PlatformBootstrapResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'x-platform-bootstrap-activation': activationSecret,
    });

    return this.http.post<PlatformBootstrapResponse>(this.endpoint, request, {
      headers,
    });
  }
}
