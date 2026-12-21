import { TestBed } from '@angular/core/testing';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { of } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { ConstantService } from 'src/app/services/constant.service';
import { PunchInTodayComponent } from './punch-in-today.component';

describe('PunchInTodayComponent', () => {
  let api: jasmine.SpyObj<ApiService>;

  beforeEach(async () => {
    api = jasmine.createSpyObj<ApiService>('ApiService', ['callApi']);
    api.callApi.and.returnValue(of({ status: 200, data: 0 }));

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
            TOTALPUNCHIN: '/attendanceTransaction/v1/totalPunchIn',
          },
        },
      ],
    });
  });

  afterEach(() => {
    localStorage.removeItem('usertype');
  });

  it('should create', () => {
    const component = new PunchInTodayComponent(
      TestBed.inject(NgxUiLoaderService),
      api,
      TestBed.inject(ConstantService),
    );

    expect(component).toBeTruthy();
  });

  it('does not request attendance data for Platform Super Admin', () => {
    localStorage.setItem('usertype', '2');
    const component = new PunchInTodayComponent(
      TestBed.inject(NgxUiLoaderService),
      api,
      TestBed.inject(ConstantService),
    );

    component.ngOnInit();

    expect(api.callApi).not.toHaveBeenCalled();
    expect(component.showloader).toBeFalse();
  });

  it('keeps attendance data loading for Company Admin', () => {
    localStorage.setItem('usertype', '3');
    const component = new PunchInTodayComponent(
      TestBed.inject(NgxUiLoaderService),
      api,
      TestBed.inject(ConstantService),
    );

    component.ngOnInit();

    expect(api.callApi).toHaveBeenCalledWith(
      '/attendanceTransaction/v1/totalPunchIn',
      { date: component.currentDate },
      'POST',
      false,
      false,
      true,
    );
  });
});
