import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { ApiService } from './api.service';
import { ConstantService } from './constant.service';

describe('ApiService', () => {
  let service: ApiService;
  let httpTestingController: HttpTestingController;
  let router: jasmine.SpyObj<Router>;
  let sessionTimeout: jasmine.Spy;

  beforeEach(() => {
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    TestBed.configureTestingModule({
      providers: [
        ApiService,
        { provide: ConstantService, useValue: { TOKEN: 'token' } },
        {
          provide: NgxUiLoaderService,
          useValue: { start: jasmine.createSpy(), stop: jasmine.createSpy() },
        },
        { provide: Router, useValue: router },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(ApiService);
    httpTestingController = TestBed.inject(HttpTestingController);
    sessionTimeout = jasmine.createSpy('sessionTimeout');
    service
      .getRefreshSessionTimeOutObservable()
      .subscribe(sessionTimeout);
  });

  afterEach(() => {
    httpTestingController.verify();
    localStorage.removeItem('token');
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('omits a stored auth token when a request does not require one', () => {
    localStorage.setItem('token', 'stale-token');

    service.callApi('auth/v1/login', {}, 'POST', false, false, false).subscribe();

    const request = httpTestingController.expectOne(`${service.baseUrl}auth/v1/login`);
    expect(request.request.headers.has('Authorization')).toBeFalse();
    request.flush({ status: 200 });
  });

  it('includes the stored auth token when a request requires one', () => {
    localStorage.setItem('token', 'valid-token');

    service.callApi('profile', {}, 'POST', false, false, true).subscribe();

    const request = httpTestingController.expectOne(`${service.baseUrl}profile`);
    expect(request.request.headers.get('Authorization')).toBe('Bearer valid-token');
    request.flush({ status: 200 });
  });

  it('includes an explicit auth token when supplied for a request', () => {
    service
      .callApi(
        'auth/v1/resetpassword',
        {},
        'POST',
        false,
        false,
        true,
        false,
        'password-reset-token',
      )
      .subscribe();

    const request = httpTestingController.expectOne(
      `${service.baseUrl}auth/v1/resetpassword`,
    );
    expect(request.request.headers.get('Authorization')).toBe(
      'Bearer password-reset-token',
    );
    request.flush({ status: 200 });
  });

  it('does not treat an ordinary 403 authorization denial as an expired session', () => {
    localStorage.setItem('token', 'valid-token');

    service
      .callApi('restricted-resource', {}, 'GET', false, false, true)
      .subscribe({ error: () => undefined });

    const request = httpTestingController.expectOne(
      `${service.baseUrl}restricted-resource`,
    );
    request.flush(
      { msg: 'Authorization Denied!' },
      { status: 403, statusText: 'Forbidden' },
    );

    expect(sessionTimeout).not.toHaveBeenCalled();
    expect(router.navigate).not.toHaveBeenCalled();
    expect(localStorage.getItem('token')).toBe('valid-token');
  });

  it('keeps the timeout flow for a 403 explicitly marked as an authentication failure', () => {
    localStorage.setItem('token', 'expired-token');

    service
      .callApi('protected-resource', {}, 'GET', false, false, true)
      .subscribe({ error: () => undefined });

    const request = httpTestingController.expectOne(
      `${service.baseUrl}protected-resource`,
    );
    request.flush(
      {
        msg: 'Authorization Denied!',
        code: 'AUTHENTICATION_REQUIRED',
      },
      { status: 403, statusText: 'Forbidden' },
    );

    expect(sessionTimeout).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['user/login']);
    expect(localStorage.getItem('token')).toBeNull();
  });
});
