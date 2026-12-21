import { Router } from '@angular/router';
import { of } from 'rxjs';
import { ApiService } from 'src/app/services/api.service';
import { CommonNotificationService } from 'src/app/services/common-notification.service';
import { ConstantService } from 'src/app/services/constant.service';
import { ModalService } from 'src/app/services/modal.service';
import { UserRequestBoxComponent } from './user-request-box.component';

function createComponent(userType: string) {
  localStorage.setItem('usertype', userType);
  localStorage.setItem('id', '42');

  const api = jasmine.createSpyObj<ApiService>('ApiService', ['callApi']);
  api.callApi.and.returnValue(of({ status: 200, totalcount: 0, data: [] }));
  const router = jasmine.createSpyObj<Router>('Router', ['navigate']);
  const commonNotifications =
    jasmine.createSpyObj<CommonNotificationService>(
      'CommonNotificationService',
      ['handleError'],
    );
  const constant = new ConstantService();

  return {
    api,
    component: new UserRequestBoxComponent(
      router,
      api,
      constant,
      new ModalService(),
      commonNotifications,
    ),
    constant,
  };
}

describe('UserRequestBoxComponent permissions', () => {
  afterEach(() => {
    localStorage.removeItem('usertype');
    localStorage.removeItem('id');
  });

  it('does not load company/employee inbox items for Platform Super Admin', () => {
    const { api, component } = createComponent('2');

    component.ngOnInit();

    expect(api.callApi).not.toHaveBeenCalled();
  });

  [
    { role: 'Company Admin', userType: '3' },
    { role: 'Employee', userType: '0' },
  ].forEach(({ role, userType }) => {
    it(`keeps the existing inbox request for ${role}`, () => {
      const { api, component, constant } = createComponent(userType);

      component.ngOnInit();

      expect(api.callApi).toHaveBeenCalledWith(
        `${constant.GETUSERINBOXDATA}?page=1&limit=25`,
        {},
        'GET',
        false,
        false,
        true,
      );
    });
  });
});
