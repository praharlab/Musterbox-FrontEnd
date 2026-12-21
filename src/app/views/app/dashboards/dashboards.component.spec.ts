import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { of } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { ChunkService } from 'src/app/services/chunk.service';
import { ConstantService } from 'src/app/services/constant.service';
import { DashboardsComponent } from './dashboards.component';

describe('DashboardsComponent', () => {
  let api: jasmine.SpyObj<ApiService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    api = jasmine.createSpyObj<ApiService>('ApiService', ['callApi']);
    api.callApi.and.returnValue(of({ status: 200, data: [] }));
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    Object.defineProperty(router, 'url', {
      value: '/app/dashboards/default',
    });

    await TestBed.configureTestingModule({
      providers: [
        { provide: ChunkService, useValue: {} },
        { provide: Router, useValue: router },
        {
          provide: NgxUiLoaderService,
          useValue: jasmine.createSpyObj('NgxUiLoaderService', ['start', 'stop']),
        },
        { provide: ApiService, useValue: api },
        {
          provide: ConstantService,
          useValue: { GETPERMISSION: '/auth/v1/finalcheckpermission' },
        },
        { provide: ActivatedRoute, useValue: {} },
      ],
    });
  });

  afterEach(() => {
    localStorage.removeItem('usertype');
  });

  it('routes Platform Super Admin away without requesting ordinary permissions', () => {
    localStorage.setItem('usertype', '2');
    const component = new DashboardsComponent(
      TestBed.inject(ChunkService),
      router,
      TestBed.inject(NgxUiLoaderService),
      api,
      TestBed.inject(ConstantService),
      TestBed.inject(ActivatedRoute),
    );

    component.ngOnInit();

    expect(api.callApi).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(
      ['/app/superadminmenus/superAdminMenu'],
      { replaceUrl: true },
    );
  });

  it('keeps Company Admin permission initialization unchanged', () => {
    localStorage.setItem('usertype', '3');
    const component = new DashboardsComponent(
      TestBed.inject(ChunkService),
      router,
      TestBed.inject(NgxUiLoaderService),
      api,
      TestBed.inject(ConstantService),
      TestBed.inject(ActivatedRoute),
    );

    component.ngOnInit();

    expect(api.callApi).toHaveBeenCalledWith(
      '/auth/v1/finalcheckpermission',
      jasmine.any(Object),
      'POST',
      true,
      false,
      true,
    );
  });
});
