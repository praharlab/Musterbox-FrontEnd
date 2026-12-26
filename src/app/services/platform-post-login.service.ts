import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { IMenuItem } from 'src/app/constants/menu';
import { environment } from 'src/environments/environment';
import { Observable, of, throwError } from 'rxjs';
import { finalize, map, shareReplay, tap } from 'rxjs/operators';

export type PlatformNavigationKey =
  | 'company-management'
  | 'company-onboarding'
  | 'product-plans'
  | 'company-subscriptions';

export interface PlatformPostLoginResponse {
  status: number;
  data: {
    identity: {
      userMasterID: number | string;
      admin: 2;
      role: 'PlatformSuperAdmin';
    };
    navigation: Array<{
      key: PlatformNavigationKey;
      label: string;
      permissions: string[];
    }>;
  };
}

@Injectable({ providedIn: 'root' })
export class PlatformPostLoginService {
  private cachedToken: string | null = null;
  private cachedResponse: PlatformPostLoginResponse | null = null;
  private pendingToken: string | null = null;
  private pendingRequest: Observable<PlatformPostLoginResponse> | null = null;

  private readonly menuItems: Record<PlatformNavigationKey, IMenuItem> = {
    'company-management': {
      icon: 'assets/menuIcons/companyIcon.svg',
      label: 'Companies',
      menu: 'Companies',
      to: `${environment.adminRoot}/masters/company_master`,
    },
    'company-onboarding': {
      icon: 'assets/menuIcons/companyIcon.svg',
      label: 'Company onboarding',
      menu: 'Company onboarding',
      to: `${environment.adminRoot}/superadminmenus/company_onboarding`,
    },
    'product-plans': {
      icon: 'assets/menuIcons/superAdminIcon.svg',
      label: 'Products & Plans',
      menu: 'Products & Plans',
      to: `${environment.adminRoot}/superadminmenus/product_master`,
    },
    'company-subscriptions': {
      icon: 'assets/menuIcons/superAdminIcon.svg',
      label: 'Company subscriptions',
      menu: 'Company subscriptions',
      to: `${environment.adminRoot}/company-subscriptions`,
    },
  };

  constructor(private http: HttpClient) {}

  load(token?: string): Observable<PlatformPostLoginResponse> {
    const authToken = token || localStorage.getItem('token');
    if (!authToken) {
      return throwError(() => new Error('Platform session token is missing.'));
    }

    if (this.cachedToken === authToken && this.cachedResponse) {
      return of(this.cachedResponse);
    }
    if (this.pendingToken === authToken && this.pendingRequest) {
      return this.pendingRequest;
    }

    const headers = new HttpHeaders({
      Authorization: `Bearer ${authToken}`,
    });
    const request = this.http
      .post<unknown>(
        `${environment.apiUrl}auth/v1/platform-postlogin`,
        {},
        { headers },
      )
      .pipe(
        map((response) => this.validateResponse(response)),
        tap((response) => {
          this.cachedToken = authToken;
          this.cachedResponse = response;
        }),
        finalize(() => {
          if (this.pendingToken === authToken) {
            this.pendingToken = null;
            this.pendingRequest = null;
          }
        }),
        shareReplay(1),
      );

    this.pendingToken = authToken;
    this.pendingRequest = request;
    return request;
  }

  toMenuItems(response: PlatformPostLoginResponse): IMenuItem[] {
    return response.data.navigation
      .map((item) => this.menuItems[item.key])
      .filter((item): item is IMenuItem => !!item)
      .map((item) => ({ ...item }));
  }

  clear(): void {
    this.cachedToken = null;
    this.cachedResponse = null;
    this.pendingToken = null;
    this.pendingRequest = null;
  }

  private validateResponse(response: unknown): PlatformPostLoginResponse {
    if (!this.isRecord(response)) {
      throw new Error('Invalid platform post-login response.');
    }

    const data =
      this.isRecord(response.data) && 'identity' in response.data
        ? response.data
        : response;
    if (
      (response.status !== undefined && response.status !== 200) ||
      !this.isRecord(data.identity) ||
      Number(data.identity.admin) !== 2 ||
      !this.isUserMasterID(data.identity.userMasterID) ||
      data.identity.role !== 'PlatformSuperAdmin' ||
      !Array.isArray(data.navigation)
    ) {
      throw new Error('Invalid platform post-login response.');
    }

    const navigation = data.navigation.flatMap((item) => {
      if (!this.isRecord(item) || !this.isPlatformNavigationKey(item.key)) {
        return [];
      }

      return [
        {
          key: item.key,
          label:
            typeof item.label === 'string'
              ? item.label
              : this.menuItems[item.key].label,
          permissions:
            Array.isArray(item.permissions) &&
            item.permissions.length > 0
              ? item.permissions.filter(
                  (permission): permission is string =>
                    typeof permission === 'string',
                )
              : [],
        },
      ];
    });

    return {
      status: 200,
      data: {
        identity: {
          userMasterID: data.identity.userMasterID,
          admin: 2,
          role: 'PlatformSuperAdmin',
        },
        navigation,
      },
    };
  }

  private isRecord(value: unknown): value is Record<string, unknown> {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  private isPlatformNavigationKey(value: unknown): value is PlatformNavigationKey {
    return (
      typeof value === 'string' &&
      Object.prototype.hasOwnProperty.call(this.menuItems, value)
    );
  }

  private isUserMasterID(value: unknown): value is number | string {
    if (typeof value === 'number') {
      return Number.isFinite(value) && value > 0;
    }

    return (
      typeof value === 'string' &&
      value.trim() !== '' &&
      Number.isFinite(Number(value)) &&
      Number(value) > 0
    );
  }
}
