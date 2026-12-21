import { Router } from '@angular/router';
import { of } from 'rxjs';
import { AppNotificationService } from 'src/app/services/app-notification.service';
import { ApiService } from 'src/app/services/api.service';
import { ConstantService } from 'src/app/services/constant.service';
import { SearchBarComponent } from './search-bar.component';

function createComponent(userType: string) {
  localStorage.setItem('usertype', userType);

  const api = jasmine.createSpyObj<ApiService>('ApiService', ['callApi']);
  api.callApi.and.returnValue(of({ status: 200, data: [] }));
  const router = jasmine.createSpyObj<Router>('Router', ['navigate']);
  const notifications = jasmine.createSpyObj<AppNotificationService>(
    'AppNotificationService',
    ['create'],
  );
  const constant = new ConstantService();

  return {
    api,
    component: new SearchBarComponent(router, api, constant, notifications),
    constant,
  };
}

describe('SearchBarComponent permissions', () => {
  afterEach(() => {
    localStorage.removeItem('usertype');
  });

  it('does not load employee/company search pages for Platform Super Admin', () => {
    const { api, component } = createComponent('2');

    component.ngOnInit();

    expect(api.callApi).not.toHaveBeenCalled();
  });

  [
    { role: 'Company Admin', userType: '3' },
    { role: 'Employee', userType: '0' },
  ].forEach(({ role, userType }) => {
    it(`keeps the existing search-page request for ${role}`, () => {
      const { api, component, constant } = createComponent(userType);

      component.ngOnInit();

      expect(api.callApi).toHaveBeenCalledWith(
        constant.SEARCHUSERPAGES,
        {},
        'GET',
        true,
        false,
        true,
      );
    });
  });
});
