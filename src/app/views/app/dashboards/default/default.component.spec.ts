import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { of } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { ConstantService } from 'src/app/services/constant.service';
import { DefaultComponent } from './default.component';

describe('DefaultComponent', () => {
  let api: jasmine.SpyObj<ApiService>;

  beforeEach(async () => {
    api = jasmine.createSpyObj<ApiService>('ApiService', ['callApi']);
    api.callApi.and.returnValue(of({ status: 200, data: {} }));

    await TestBed.configureTestingModule({
      providers: [
        {
          provide: NgxUiLoaderService,
          useValue: jasmine.createSpyObj('NgxUiLoaderService', ['start', 'stop']),
        },
        { provide: ApiService, useValue: api },
        {
          provide: ConstantService,
          useValue: {
            GETCOMPANYANALYTICSDATA:
              '/companymaster/v1/getCompanyAnalyticsData',
          },
        },
        { provide: Router, useValue: jasmine.createSpyObj('Router', ['navigate']) },
      ],
    });
  });

  afterEach(() => {
    localStorage.removeItem('usertype');
  });

  it('does not load company analytics for Platform Super Admin', () => {
    localStorage.setItem('usertype', '2');
    const component = new DefaultComponent(
      TestBed.inject(NgxUiLoaderService),
      api,
      TestBed.inject(ConstantService),
      TestBed.inject(Router),
    );

    component.ngOnInit();

    expect(api.callApi).not.toHaveBeenCalled();
  });

  it('keeps company analytics loading for Company Admin', () => {
    localStorage.setItem('usertype', '3');
    const component = new DefaultComponent(
      TestBed.inject(NgxUiLoaderService),
      api,
      TestBed.inject(ConstantService),
      TestBed.inject(Router),
    );

    component.ngOnInit();

    expect(api.callApi).toHaveBeenCalledWith(
      '/companymaster/v1/getCompanyAnalyticsData',
      {},
      'GET',
      true,
      false,
      true,
    );
  });
});
