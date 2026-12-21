import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { ApiService } from 'src/app/services/api.service';
import { ConstantService } from 'src/app/services/constant.service';
import { AnalyticsComponent } from './analytics.component';

describe('AnalyticsComponent', () => {
  let api: jasmine.SpyObj<ApiService>;

  beforeEach(async () => {
    api = jasmine.createSpyObj<ApiService>('ApiService', ['callApi']);

    await TestBed.configureTestingModule({
      providers: [
        {
          provide: NgxUiLoaderService,
          useValue: jasmine.createSpyObj('NgxUiLoaderService', ['start', 'stop']),
        },
        { provide: ApiService, useValue: api },
        {
          provide: ConstantService,
          useValue: { GETPERMISSION: '/auth/v1/finalcheckpermission' },
        },
        { provide: Router, useValue: jasmine.createSpyObj('Router', ['navigate']) },
        { provide: ActivatedRoute, useValue: {} },
      ],
    });
  });

  afterEach(() => {
    localStorage.removeItem('usertype');
  });

  it('does not request ordinary permissions for Platform Super Admin', () => {
    localStorage.setItem('usertype', '2');
    const component = new AnalyticsComponent(
      TestBed.inject(NgxUiLoaderService),
      api,
      TestBed.inject(ConstantService),
      TestBed.inject(Router),
      TestBed.inject(ActivatedRoute),
    );

    component.checkpermission();

    expect(api.callApi).not.toHaveBeenCalled();
  });
});
