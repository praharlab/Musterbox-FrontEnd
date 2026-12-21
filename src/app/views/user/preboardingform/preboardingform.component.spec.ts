import { fakeAsync, tick } from '@angular/core/testing';
import { convertToParamMap, ActivatedRoute, Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { Observable, of, throwError } from 'rxjs';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { AppNotificationService } from 'src/app/services/app-notification.service';
import { ApiService } from 'src/app/services/api.service';
import { ConstantService } from 'src/app/services/constant.service';
import { PreboardingformComponent } from './preboardingform.component';

const lookupResponse = {
  status: 200,
  data: [
    {
      preboardingFormCustomizeID: 77,
      fieldLabel: 'Custom Prompt',
      inputType: 'text',
      isRequired: true,
    },
  ],
  designation: [{ designationId: 52, designationName: 'Role' }],
  branch: [{ branchMasterID: 41, branchName: 'Office' }],
  companyData: { companyMasterID: 24, companyName: 'Company' },
};

function createRoute(id: string | null, jobApplicationID: string | null): ActivatedRoute {
  return {
    snapshot: {
      paramMap: convertToParamMap(id === null ? {} : { id }),
      queryParamMap: convertToParamMap(
        jobApplicationID === null ? {} : { jobApplicationID },
      ),
    },
  } as ActivatedRoute;
}

function createHarness(
  route = createRoute('opaque-secret', '456'),
  response: Observable<any> = of({ status: 200, message: 'Created' }),
  formResponse: any = lookupResponse,
) {
  const spinner = jasmine.createSpyObj<NgxUiLoaderService>('NgxUiLoaderService', [
    'start',
    'stop',
  ]);
  const router = jasmine.createSpyObj<Router>('Router', ['navigate']);
  const notifications = jasmine.createSpyObj<AppNotificationService>(
    'AppNotificationService',
    ['create'],
  );
  const api = jasmine.createSpyObj<ApiService>('ApiService', ['callApi']);
  const constant = new ConstantService();
  api.callApi.and.callFake((endpoint: string) => {
    if (endpoint === constant.GETPREBOARDINGCUSTOMIZEBYSECRECTKEY) {
      return of(formResponse);
    }
    if (endpoint === constant.CREATEPREBOARDING) {
      return response;
    }
    return of({ status: 200, data: [] });
  });

  const component = new PreboardingformComponent(
    spinner,
    router,
    notifications,
    api,
    constant,
    route,
  );
  component.ngOnInit();

  return { component, api, constant, notifications };
}

describe('PreboardingformComponent', () => {
  it('locks posting options and submits link values with custom answers', fakeAsync(() => {
    const { component, api, constant } = createHarness();
    expect(component.postingBranchID).toBe(41);
    expect(component.postingDesignationID).toBe(52);
    expect(component.allBranch).toEqual(lookupResponse.branch);
    expect(component.alldesignation).toEqual(lookupResponse.designation);
    component.addpreboarding = {
      valid: true,
      value: {
        firstName: 'Candidate',
        middleName: '',
        lastName: 'Example',
        userNumber: 5551234567,
        dob: '1990-04-15',
        designationID: 999,
        branchMasterID: 999,
        email: 'candidate@example.test',
        address: 'Example address',
        userNumberCountryMasterID: 103,
        'Custom Prompt': 'Custom answer',
      },
      resetForm: jasmine.createSpy('resetForm'),
    } as unknown as NgForm;

    const lookupCall = api.callApi.calls
      .allArgs()
      .find(([endpoint]) => endpoint === constant.GETPREBOARDINGCUSTOMIZEBYSECRECTKEY);
    expect(lookupCall).toEqual([
      constant.GETPREBOARDINGCUSTOMIZEBYSECRECTKEY,
      { secretKey: 'opaque-secret', jobApplicationID: 456 },
      'POST',
      true,
      false,
      true,
    ]);

    component.onSubmit();

    const submitCall = api.callApi.calls
      .allArgs()
      .find(([endpoint]) => endpoint === constant.CREATEPREBOARDING);
    expect(submitCall).toBeDefined();
    const body = submitCall && submitCall[1];
    expect(body.secretKey).toBe('opaque-secret');
    expect(body.jobApplicationID).toBe(456);
    expect(body.preboardingMasterID).toBeUndefined();
    expect(body.companyMasterID).toBe(24);
    expect(body.designationID).toBe(52);
    expect(body.branchMasterID).toBe(41);
    expect(body.preboardingstatus).toBe('Screening');
    expect(body.nestedBody).toEqual([
      { preboardingFormCustomizeID: 77, value: 'Custom answer' },
    ]);
    expect(body.createBy).toBeUndefined();
    expect(body.createByIp).toBeUndefined();
    tick(3000);
  }));

  it('shows a safe error and skips lookup when the application ID is missing', () => {
    const { component, api, constant } = createHarness(
      createRoute('opaque-secret', null),
    );

    expect(component.linkError).toContain('invalid, expired');
    expect(component.linkError).not.toContain('opaque-secret');
    expect(
      api.callApi.calls.allArgs().some(
        ([endpoint]) => endpoint === constant.GETPREBOARDINGCUSTOMIZEBYSECRECTKEY,
      ),
    ).toBeFalse();
  });

  [
    '0',
    '001',
    'not-a-number',
    '1e2',
    '9007199254740992',
  ].forEach((jobApplicationID) => {
    it(`shows a safe error and skips lookup for invalid application ID ${jobApplicationID}`, () => {
      const { component, api, constant } = createHarness(
        createRoute('opaque-secret', jobApplicationID),
      );

      expect(component.linkError).toContain('invalid, expired');
      expect(component.linkError).not.toContain('opaque-secret');
      expect(
        api.callApi.calls.allArgs().some(
          ([endpoint]) =>
            endpoint === constant.GETPREBOARDINGCUSTOMIZEBYSECRECTKEY,
        ),
      ).toBeFalse();
    });
  });

  it('shows a safe error when the secret-key lookup rejects the link', () => {
    const { component } = createHarness(
      createRoute('opaque-secret', '456'),
      of({ status: 200, message: 'unused' }),
      { status: 401, message: 'Do not show this response' },
    );

    expect(component.linkError).toContain('invalid, expired');
    expect(component.linkError).not.toContain('opaque-secret');
    expect(component.linkError).not.toContain('Do not show this response');
    expect(component.showForm1).toBeFalse();
  });

  it('shows a safe error if the lookup does not return single posting options', () => {
    const { component } = createHarness(
      createRoute('opaque-secret', '456'),
      of({ status: 200, message: 'unused' }),
      { ...lookupResponse, branch: [] },
    );

    expect(component.linkError).toContain('invalid, expired');
    expect(component.linkError).not.toContain('opaque-secret');
    expect(component.showForm1).toBeFalse();
  });

  it('shows a safe link error when submission is rejected as mismatched', () => {
    const { component } = createHarness(
      createRoute('opaque-secret', '456'),
      throwError(() => ({ status: 403, message: 'Do not show this response' })),
    );
    component.addpreboarding = {
      valid: true,
      value: { firstName: 'Candidate', 'Custom Prompt': 'Answer' },
    } as unknown as NgForm;

    component.onSubmit();

    expect(component.linkError).toContain('not associated with this application');
    expect(component.linkError).not.toContain('opaque-secret');
  });
});
