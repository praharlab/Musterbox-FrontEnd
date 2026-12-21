import { Renderer2 } from '@angular/core';
import { fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { NgForm } from '@angular/forms';
import { Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { of } from 'rxjs';
import { AppNotificationService } from 'src/app/services/app-notification.service';
import { ApiService } from 'src/app/services/api.service';
import { ChatNotificationCountService } from 'src/app/services/chat-notification-count.service';
import { ConstantService } from 'src/app/services/constant.service';
import { PlatformPostLoginService } from 'src/app/services/platform-post-login.service';
import { LoginComponent } from './login.component';

function createLogin(response: any, platformResponse?: any) {
  const spinner = jasmine.createSpyObj<NgxUiLoaderService>(
    'NgxUiLoaderService',
    ['start', 'stop'],
  );
  const notifications = jasmine.createSpyObj<AppNotificationService>(
    'AppNotificationService',
    ['create'],
  );
  const router = jasmine.createSpyObj<Router>('Router', ['navigate']);
  const api = jasmine.createSpyObj<ApiService>('ApiService', ['callApi']);
  const constant = new ConstantService();
  const chatNotificationCountService = jasmine.createSpyObj<ChatNotificationCountService>(
    'ChatNotificationCountService',
    ['logout', 'chatBotHide'],
  );
  const platformPostLogin = jasmine.createSpyObj<PlatformPostLoginService>(
    'PlatformPostLoginService',
    ['load', 'clear'],
  );
  platformPostLogin.load.and.returnValue(of(platformResponse));
  api.callApi.and.returnValue(of(response));

  const component = new LoginComponent(
    {} as Renderer2,
    spinner,
    notifications,
    router,
    api,
    constant,
    chatNotificationCountService,
    platformPostLogin,
  );
  component.loginForm = {
    valid: true,
    value: { phone: '5550100100', password: 'password' },
  } as NgForm;

  return {
    api,
    component,
    constant,
    notifications,
    router,
    spinner,
    platformPostLogin,
  };
}

describe('LoginComponent', () => {
  afterEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  [
    {
      response: null,
      message: 'Invalid login response. Please try again.',
    },
    {
      response: { status: 200 },
      message: 'Invalid login response. Please try again.',
    },
    {
      response: { status: 200, data: { usermasterid: 42 } },
      message: 'Login response is incomplete. Please try again or contact support.',
    },
  ].forEach(({ response, message }) => {
    it('reports an invalid login response and releases the submit state', () => {
      const { component, notifications, router, spinner } = createLogin(response);

      component.onSubmit();

      expect(notifications.create).toHaveBeenCalledWith(
        'Error',
        message,
        jasmine.any(String),
        jasmine.any(Object),
      );
      expect(component.buttonDisabled).toBeFalse();
      expect(component.buttonState).toBe('');
      expect(spinner.stop).toHaveBeenCalled();
      expect(router.navigate).not.toHaveBeenCalled();
    });
  });

  it('stores the forced-reset token only in session storage', fakeAsync(() => {
    const { component, router } = createLogin({
      status: 200,
      data: {
        resetpassword: 1,
        usermasterid: 42,
        admin: 2,
        token: 'password-reset-token',
      },
    });
    router.navigate.and.returnValue(Promise.resolve(true));

    component.onSubmit();

    expect(sessionStorage.getItem('resetToken')).toBe('password-reset-token');
    expect(localStorage.getItem('resetID')).toBe('42');
    expect(localStorage.getItem('token')).toBeNull();

    tick(2000);
    flushMicrotasks();
    expect(router.navigate).toHaveBeenCalledWith(['user/resetpassword']);
  }));

  it('initializes Platform Super Admin access and completes dashboard navigation', fakeAsync(() => {
    const { api, component, constant, router, platformPostLogin, spinner } = createLogin(
      {
        status: 200,
        data: {
          usermasterid: 37,
          admin: 2,
          token: 'platform-token',
          companyMasterID: 14,
        },
      },
      {
        status: 200,
        data: {
          identity: {
            userMasterID: 37,
            admin: 2,
            role: 'PlatformSuperAdmin',
          },
          navigation: [],
        },
      },
    );
    router.navigate.and.returnValue(Promise.resolve(true));

    component.onSubmit();
    flushMicrotasks();

    expect(platformPostLogin.load).toHaveBeenCalledWith('platform-token');
    expect(api.callApi.calls.count()).toBe(1);
    expect(api.callApi.calls.mostRecent().args[0]).toBe(constant.LOGIN);
    expect(
      api.callApi.calls
        .allArgs()
        .some(([requestUrl]) => requestUrl === constant.GETPERMISSION),
    ).toBeFalse();
    expect(localStorage.getItem('token')).toBe('platform-token');
    expect(router.navigate).toHaveBeenCalledWith([
      '/app',
      'superadminmenus',
      'superAdminMenu',
    ]);
    expect(component.buttonDisabled).toBeFalse();
    expect(spinner.stop).toHaveBeenCalled();
  }));

  it('reports when Platform Super Admin dashboard navigation is canceled', fakeAsync(() => {
    const { component, notifications, router, spinner } = createLogin(
      {
        status: 200,
        data: {
          usermasterid: 37,
          admin: 2,
          token: 'platform-token',
          companyMasterID: 14,
        },
      },
      {
        status: 200,
        data: {
          identity: {
            userMasterID: 37,
            admin: 2,
            role: 'PlatformSuperAdmin',
          },
          navigation: [],
        },
      },
    );
    router.navigate.and.returnValue(Promise.resolve(false));

    component.onSubmit();
    flushMicrotasks();

    expect(notifications.create).toHaveBeenCalledWith(
      'Error',
      'Platform dashboard navigation was blocked.',
      jasmine.any(String),
      jasmine.any(Object),
    );
    expect(component.buttonDisabled).toBeFalse();
    expect(spinner.stop).toHaveBeenCalled();
  }));

  it('preserves the Company Admin and Employee permission-based login route', () => {
    const { component, router, platformPostLogin } = createLogin({
      status: 200,
      data: {
        usermasterid: 51,
        admin: 0,
        token: 'company-user-token',
        companyMasterID: 14,
      },
    });
    router.navigate.and.returnValue(Promise.resolve(true));

    component.onSubmit();

    expect(platformPostLogin.load).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith([
      'app/dashboards/analytics',
    ]);
  });

  it('preserves Company Admin dashboard routing without platform post-login', fakeAsync(() => {
    const { component, router, platformPostLogin } = createLogin({
      status: 200,
      data: {
        usermasterid: 52,
        admin: 3,
        token: 'company-admin-token',
        companyMasterID: 14,
      },
    });
    router.navigate.and.returnValue(Promise.resolve(true));

    component.onSubmit();
    flushMicrotasks();

    expect(platformPostLogin.load).not.toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['app/dashboards/default']);
  }));
});
