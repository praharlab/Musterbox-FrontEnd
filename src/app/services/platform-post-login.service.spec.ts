import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PlatformPostLoginService } from './platform-post-login.service';

describe('PlatformPostLoginService', () => {
  let service: PlatformPostLoginService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PlatformPostLoginService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(PlatformPostLoginService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('uses the supplied token and limits navigation to known provisioning pages', () => {
    let response: any;
    service.load('platform-token').subscribe((value) => (response = value));

    const request = http.expectOne('/api/auth/v1/platform-postlogin');
    expect(request.request.headers.get('Authorization')).toBe('Bearer platform-token');
    request.flush({
      status: 200,
      data: {
        identity: {
          userMasterID: 37,
          admin: 2,
          role: 'PlatformSuperAdmin',
        },
        navigation: [
          {
            key: 'company-management',
            label: 'Companies',
            permissions: [
              'POST /companymaster/v1/getalldata',
              'POST /companymaster/v1/statuschange',
            ],
          },
          {
            key: 'company-onboarding',
            label: 'Company onboarding',
            permissions: [
              'POST /companymaster/v1/add',
              'POST /companymaster/v1/getalldata',
              'POST /companymaster/v1/search',
              'POST /companymaster/v2/getalldata',
              'GET /companymaster/v1/getCompanySubscriptionPlanAnalyticsData',
              'GET /companymaster/v1/getbyid/:id',
            ],
          },
          {
            key: 'product-plans',
            label: 'Product plans',
            permissions: [
              'POST /productmaster/v1/add',
              'POST /productmaster/v1/getalldata',
              'POST /productmaster/v1/updatebyid',
              'POST /productmaster/v1/statuschanges',
              'GET /productmaster/v1/getbyid/:id',
            ],
          },
          {
            key: 'company-subscriptions',
            label: 'Company subscriptions',
            permissions: [
              'POST /subscription/v1/add',
              'POST /subscription/v1/getalldata',
              'POST /subscription/v1/updatebyid',
              'POST /subscription/v1/statuschanges',
              'POST /subscription/v1/getActiveSubscription',
              'GET /subscription/v1/getSubscriptionPlanExpiration',
              'GET /subscription/v1/getbyid/:id',
            ],
          },
          {
            key: 'operation-admin',
            label: 'Operation administration',
            permissions: ['POST /operation/v1/add'],
          },
        ],
      },
    });

    expect(response.data.navigation.map((item) => item.key)).toEqual([
      'company-management',
      'company-onboarding',
      'product-plans',
      'company-subscriptions',
    ]);
    expect(service.toMenuItems(response).map((item) => item.to)).toEqual([
      '/app/masters/company_master',
      '/app/superadminmenus/company_onboarding',
      '/app/superadminmenus/product_master',
      '/app/company-subscriptions',
    ]);
  });

  it('normalizes the direct API payload with key-only navigation entries', () => {
    let response: any;
    service.load('platform-token').subscribe((value) => (response = value));

    http.expectOne('/api/auth/v1/platform-postlogin').flush({
      identity: {
        userMasterID: 37,
        admin: 2,
        role: 'PlatformSuperAdmin',
      },
      navigation: [
        { key: 'company-management' },
        { key: 'company-onboarding' },
        { key: 'product-plans' },
        { key: 'company-subscriptions' },
      ],
    });

    expect(response.status).toBe(200);
    expect(response.data.identity).toEqual({
      userMasterID: 37,
      admin: 2,
      role: 'PlatformSuperAdmin',
    });
    expect(response.data.navigation.map((item) => item.key)).toEqual([
      'company-management',
      'company-onboarding',
      'product-plans',
      'company-subscriptions',
    ]);
    expect(service.toMenuItems(response).map((item) => item.label)).toEqual([
      'Companies',
      'Company onboarding',
      'Products & Plans',
      'Company subscriptions',
    ]);
  });

  it('rejects direct payloads that do not validate as Platform Super Admin', () => {
    let requestError: Error | undefined;
    service.load('platform-token').subscribe({
      error: (error: Error) => (requestError = error),
    });

    http.expectOne('/api/auth/v1/platform-postlogin').flush({
      identity: {
        userMasterID: 37,
        admin: 1,
        role: 'CompanyAdmin',
      },
      navigation: [{ key: 'company-onboarding' }],
    });

    expect(requestError?.message).toBe('Invalid platform post-login response.');
  });

  it('reuses the validated response for the same token', () => {
    const validResponse = {
      status: 200,
      data: {
        identity: {
          userMasterID: 37,
          admin: 2,
          role: 'PlatformSuperAdmin',
        },
        navigation: [],
      },
    };
    service.load('platform-token').subscribe();
    http.expectOne('/api/auth/v1/platform-postlogin').flush(validResponse);

    let cachedResponse: any;
    service.load('platform-token').subscribe((value) => (cachedResponse = value));

    expect(cachedResponse).toEqual(validResponse);
    http.expectNone('/api/auth/v1/platform-postlogin');
  });
});
