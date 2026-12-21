import { Router } from '@angular/router';
import { of } from 'rxjs';
import { AppNotificationService } from 'src/app/services/app-notification.service';
import { ApiService } from 'src/app/services/api.service';
import { ChatNotificationCountService } from 'src/app/services/chat-notification-count.service';
import { ChatService } from 'src/app/services/chat.service';
import { ConstantService } from 'src/app/services/constant.service';
import { ChatNotificationComponent } from './chat-notification.component';

function createComponent(userType: string) {
  localStorage.setItem('usertype', userType);
  localStorage.setItem('id', '42');

  const api = jasmine.createSpyObj<ApiService>('ApiService', ['callApi']);
  api.callApi.and.returnValue(of({ status: 403 }));

  const router = jasmine.createSpyObj<Router>('Router', ['navigate']);
  const chatService = jasmine.createSpyObj<ChatService>('ChatService', ['onMessage']);
  const notifications = jasmine.createSpyObj<AppNotificationService>(
    'AppNotificationService',
    ['create'],
  );
  const chatNotificationCountService =
    jasmine.createSpyObj<ChatNotificationCountService>(
      'ChatNotificationCountService',
      ['login', 'chatBotShow', 'logout', 'chatBotHide'],
    );

  return {
    api,
    component: new ChatNotificationComponent(
      router,
      router,
      api,
      new ConstantService(),
      chatService,
      notifications,
      chatNotificationCountService,
    ),
  };
}

describe('ChatNotificationComponent permissions', () => {
  afterEach(() => {
    localStorage.removeItem('usertype');
    localStorage.removeItem('id');
  });

  it('does not request ordinary permissions for Platform Super Admin', () => {
    const { api, component } = createComponent('2');

    component.ngOnInit();

    expect(api.callApi).not.toHaveBeenCalled();
  });

  [
    { role: 'Company Admin', userType: '3' },
    { role: 'Employee', userType: '0' },
  ].forEach(({ role, userType }) => {
    it(`keeps the existing permission request for ${role}`, () => {
      const { api, component } = createComponent(userType);

      component.ngOnInit();

      expect(api.callApi).toHaveBeenCalledWith(
        new ConstantService().GETPERMISSION,
        { userMasterID: '42' },
        'POST',
        true,
        false,
        true,
      );
    });
  });
});
