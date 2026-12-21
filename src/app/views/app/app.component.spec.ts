import { AppComponent } from './app.component';
import { Router } from '@angular/router';
import { SidebarService } from 'src/app/containers/layout/sidebar/sidebar.service';
import { ChunkService } from 'src/app/services/chunk.service';
import { ChatNotificationCountService } from 'src/app/services/chat-notification-count.service';
import { ChatService } from 'src/app/services/chat.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { ApiService } from 'src/app/services/api.service';
import { ConstantService } from 'src/app/services/constant.service';
import { of } from 'rxjs';

describe('AppComponent permission initialization', () => {
  let component: AppComponent;
  let api: jasmine.SpyObj<ApiService>;
  let spinner: jasmine.SpyObj<NgxUiLoaderService>;
  let chatService: jasmine.SpyObj<ChatService>;
  let chatNotificationCountService: jasmine.SpyObj<ChatNotificationCountService>;

  beforeEach(() => {
    localStorage.removeItem('usertype');
    localStorage.removeItem('id');

    const sidebarService = jasmine.createSpyObj<SidebarService>(
      'SidebarService',
      ['getSidebar'],
    );
    const chunkRouter = jasmine.createSpyObj<Router>('Router', [], {
      events: of(),
    });
    const chunkService = new ChunkService(chunkRouter);
    chatService = jasmine.createSpyObj<ChatService>(
      'ChatService',
      ['connect', 'listSignIn', 'listDisconnect', 'disconnect'],
    );
    chatNotificationCountService =
      jasmine.createSpyObj<ChatNotificationCountService>(
        'ChatNotificationCountService',
        ['chatBotShow', 'logout', 'chatBotHide'],
      );
    spinner = jasmine.createSpyObj<NgxUiLoaderService>(
      'NgxUiLoaderService',
      ['start', 'stop'],
    );
    api = jasmine.createSpyObj<ApiService>('ApiService', ['callApi']);
    api.callApi.and.returnValue(of({ status: 200, master: [] }));

    localStorage.setItem('usertype', '2');
    component = new AppComponent(
      sidebarService,
      chunkService,
      chatService,
      chatNotificationCountService,
      spinner,
      api,
      new ConstantService(),
    );
  });

  afterEach(() => {
    localStorage.removeItem('usertype');
    localStorage.removeItem('id');
  });

  it('does not request ordinary FormMaster permissions for Platform Super Admin', () => {
    localStorage.setItem('usertype', '2');

    component.checkPermission();

    expect(component.isPlatformSuperAdmin).toBeTrue();
    expect(api.callApi).not.toHaveBeenCalled();
    expect(spinner.stop).toHaveBeenCalledWith('oninit');
    expect(chatService.connect).not.toHaveBeenCalled();
    expect(chatNotificationCountService.chatBotShow).not.toHaveBeenCalled();
  });

  it('keeps ordinary permission initialization for company users', () => {
    localStorage.setItem('usertype', '0');

    component.checkPermission();

    expect(component.isPlatformSuperAdmin).toBeFalse();
    expect(api.callApi).toHaveBeenCalledWith(
      new ConstantService().GETPERMISSION,
      { userMasterID: null },
      'POST',
      true,
      false,
      true,
    );
  });
});
