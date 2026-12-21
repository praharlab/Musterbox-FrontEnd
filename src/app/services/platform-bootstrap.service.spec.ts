import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from 'src/environments/environment';
import { PlatformBootstrapService } from './platform-bootstrap.service';

describe('PlatformBootstrapService', () => {
  let service: PlatformBootstrapService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        PlatformBootstrapService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });
    service = TestBed.inject(PlatformBootstrapService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('sends setup fields as JSON and the activation secret only in its dedicated header', () => {
    const requestBody = {
      companyName: 'Musterbox',
      companyAddress: 'Pune, Maharashtra, India',
      firstName: 'Test Admin',
      userNumber: '5550100100',
      email: 'setup@example.test',
      password: 'a-secure-password',
      confirmPassword: 'a-secure-password',
    };
    const activationSecret = 'runtime-only-activation-secret';
    let response: unknown;

    service.complete(requestBody, activationSecret).subscribe((value) => {
      response = value;
    });

    const request = httpTestingController.expectOne(
      `${environment.apiUrl}platform-bootstrap/v1/complete`,
    );
    expect(request.request.method).toBe('POST');
    expect(request.request.headers.get('x-platform-bootstrap-activation')).toBe(
      activationSecret,
    );
    expect(request.request.headers.has('Authorization')).toBeFalse();
    expect(request.request.body).toEqual(requestBody);
    expect(JSON.stringify(request.request.body)).not.toContain(activationSecret);

    const successResponse = {
      status: 201 as const,
      data: { companyMasterID: 1, userMasterID: 2 },
    };
    request.flush(successResponse, { status: 201, statusText: 'Created' });
    expect(response).toEqual(successResponse);
  });
});
