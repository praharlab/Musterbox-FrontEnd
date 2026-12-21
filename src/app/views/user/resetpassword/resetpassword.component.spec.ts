import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { of } from 'rxjs';
import { AppNotificationService } from 'src/app/services/app-notification.service';
import { ApiService } from 'src/app/services/api.service';
import { ConstantService } from 'src/app/services/constant.service';
import { ResetpasswordComponent } from './resetpassword.component';

function createResetPassword() {
  const api = jasmine.createSpyObj<ApiService>('ApiService', ['callApi']);
  api.callApi.and.returnValue(
    of({ status: 400, message: 'Invalid old password.' }),
  );
  const notifications = jasmine.createSpyObj<AppNotificationService>(
    'AppNotificationService',
    ['create'],
  );
  const router = jasmine.createSpyObj<Router>('Router', ['navigate']);
  const constant = new ConstantService();
  const component = new ResetpasswordComponent(
    api,
    constant,
    notifications,
    router,
  );
  component.resetForm = {
    valid: true,
    value: {
      oldPassword: 'old-password',
      newPassword: 'new-password',
      confPassword: 'new-password',
    },
  } as NgForm;

  return { api, component, constant, notifications };
}

describe('ResetpasswordComponent', () => {
  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('sends the session reset token as the bearer token', () => {
    const { api, component, constant } = createResetPassword();
    localStorage.setItem('resetID', '42');
    sessionStorage.setItem('resetToken', 'password-reset-token');

    component.onSubmit();

    expect(api.callApi).toHaveBeenCalledWith(
      constant.RESETPASSWORD,
      {
        userMasterID: '42',
        password: 'old-password',
        newpassword: 'new-password',
      },
      'POST',
      true,
      false,
      true,
      false,
      'password-reset-token',
    );
  });

  it('does not send the reset request without a reset token', () => {
    const { api, component, notifications } = createResetPassword();
    localStorage.setItem('resetID', '42');

    component.onSubmit();

    expect(api.callApi).not.toHaveBeenCalled();
    expect(notifications.create).toHaveBeenCalledWith(
      'Error',
      'Your password reset session has expired. Please log in again.',
      jasmine.any(String),
      jasmine.any(Object),
    );
  });
});
