import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from 'src/app/shared/auth.service';
import { LangService } from 'src/app/shared/lang.service';
import { ApiService } from 'src/app/services/api.service';
import { ChatNotificationCountService } from 'src/app/services/chat-notification-count.service';
import { CompanyLogoService } from 'src/app/services/company-logo.service';
import { ConstantService } from 'src/app/services/constant.service';
import { SidebarService } from '../sidebar/sidebar.service';
import { TopnavComponent } from './topnav.component';

function createComponent(userType: string) {
  localStorage.setItem('usertype', userType);
  localStorage.setItem('id', '42');
  localStorage.setItem('company_id', '100');

  const sidebarService = jasmine.createSpyObj<SidebarService>(
    'SidebarService',
    ['getSidebar'],
  );
  sidebarService.getSidebar.and.returnValue(
    of({
      containerClassnames: 'menu-default',
      menuClickCount: 0,
      selectedMenuHasSubItems: false,
    }),
  );

  const authService = jasmine.createSpyObj<AuthService>('AuthService', ['getUser']);
  authService.getUser.and.returnValue(Promise.resolve(null));

  const router = jasmine.createSpyObj<Router>('Router', ['navigate']);
  const langService = jasmine.createSpyObj<LangService>(
    'LangService',
    ['init'],
    {
      supportedLanguages: [],
      languageShorthand: 'en',
      isSingleLang: false,
    },
  );
  const api = jasmine.createSpyObj<ApiService>('ApiService', ['callApi']);
  api.callApi.and.returnValue(
    of({
      status: 200,
      data: {
        companyLogo: '',
        companyName: '',
        photo: '',
        displayName: '',
      },
    }),
  );
  const chatNotificationCountService =
    jasmine.createSpyObj<ChatNotificationCountService>(
      'ChatNotificationCountService',
      ['login', 'logout', 'chatBotShow', 'chatBotHide'],
    );
  const component = new TopnavComponent(
    sidebarService,
    authService,
    router,
    langService,
    api,
    new ConstantService(),
    {} as ActivatedRoute,
    chatNotificationCountService,
    new CompanyLogoService(),
  );

  return { api, component };
}

describe('TopnavComponent dashboard initialization', () => {
  afterEach(() => {
    localStorage.removeItem('usertype');
    localStorage.removeItem('id');
    localStorage.removeItem('company_id');
  });

  it('does not load company profile or notification APIs for Platform Super Admin', async () => {
    const { api, component } = createComponent('2');

    await component.ngOnInit();

    expect(api.callApi).not.toHaveBeenCalled();
    component.ngOnDestroy();
  });

  [
    { role: 'Company Admin', userType: '3' },
    { role: 'Employee', userType: '0' },
  ].forEach(({ role, userType }) => {
    it(`keeps the existing company dashboard requests for ${role}`, async () => {
      const { api, component } = createComponent(userType);

      await component.ngOnInit();

      const requestPaths = api.callApi.calls
        .allArgs()
        .map(([requestPath]) => requestPath);
      const constant = new ConstantService();
      expect(requestPaths).toContain(constant.GETNOTIFICATIONCOUNT);
      expect(requestPaths).toContain(`${constant.VIEWCOMPANYDATA}100`);
      expect(requestPaths).toContain(`${constant.VIEWCOMPANYCONTACTDATA}42`);
      component.ngOnDestroy();
    });
  });
});
