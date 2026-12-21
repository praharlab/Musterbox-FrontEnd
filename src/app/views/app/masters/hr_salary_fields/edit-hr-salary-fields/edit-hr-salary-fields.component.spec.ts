import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { of } from 'rxjs';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { TranslateModule } from '@ngx-translate/core';
import { NgSelectModule } from '@ng-select/ng-select';
import { AppNotificationService } from 'src/app/services/app-notification.service';
import { ApiService } from 'src/app/services/api.service';
import { ConstantService } from 'src/app/services/constant.service';
import { FormValueStorageService } from 'src/app/services/form-value-storage.service';

import { EditHrSalaryFieldsComponent } from './edit-hr-salary-fields.component';

describe('EditHrSalaryFieldsComponent', () => {
  let component: EditHrSalaryFieldsComponent;
  let fixture: ComponentFixture<EditHrSalaryFieldsComponent>;
  let apiService: jasmine.SpyObj<ApiService>;

  const monthRows = [
    { month: 'February', number: 2 },
    { month: 'January', number: 1 },
  ];
  const queryMetadata = { command: 'SELECT', rowCount: 2 };
  const constantService = {
    GETMONTHNAMELIST: 'view/v1/getMonthNameList',
    GETALLPAYHEAD: 'payhead/v1/getall',
  };

  beforeEach(waitForAsync(() => {
    apiService = jasmine.createSpyObj('ApiService', ['callApi']);
    apiService.callApi.and.callFake((url: string) =>
      of(
        url === constantService.GETMONTHNAMELIST
          ? { status: 200, data: [monthRows, queryMetadata] }
          : { status: 200, data: [] },
      ),
    );

    TestBed.configureTestingModule({
      declarations: [EditHrSalaryFieldsComponent],
      imports: [FormsModule, TranslateModule.forRoot(), NgSelectModule],
      providers: [
        { provide: ApiService, useValue: apiService },
        { provide: ConstantService, useValue: constantService },
        { provide: NgxUiLoaderService, useValue: { start: jasmine.createSpy(), stop: jasmine.createSpy() } },
        { provide: Router, useValue: {} },
        { provide: ActivatedRoute, useValue: {} },
        { provide: AppNotificationService, useValue: {} },
        { provide: HttpClient, useValue: {} },
        {
          provide: FormValueStorageService,
          useValue: { getData: jasmine.createSpy().and.returnValue(null) },
        },
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EditHrSalaryFieldsComponent);
    component = fixture.componentInstance;
    spyOn(component, 'getproduct');
    spyOn(component, 'getIPAddress');
    spyOn(component, 'getsalaryfields');
    spyOn(component, 'allparentform');
    spyOn(component, 'editsalaryfields');
  });

  it('loads the fixed month view and preserves the sorted All option', () => {
    fixture.detectChanges();

    expect(apiService.callApi).toHaveBeenCalledWith(
      constantService.GETMONTHNAMELIST,
      {},
      'GET',
      true,
      true,
      true,
    );
    expect(component.monthname).toEqual([
      { month: 'All', number: 0 },
      { month: 'January', number: 1 },
      { month: 'February', number: 2 },
    ]);
  });
});
