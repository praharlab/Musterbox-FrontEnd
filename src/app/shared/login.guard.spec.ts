import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { firstValueFrom, isObservable, Observable, of } from 'rxjs';
import { LoginGuard } from './login.guard';
import {
  PlatformPostLoginResponse,
  PlatformPostLoginService,
} from 'src/app/services/platform-post-login.service';

describe('LoginGuard platform redirect', () => {
  let guard: LoginGuard;
  let router: jasmine.SpyObj<Router>;
  let platformPostLogin: jasmine.SpyObj<PlatformPostLoginService>;
  const route = new ActivatedRouteSnapshot();
  const state = { url: '/user/login' } as RouterStateSnapshot;

  function tokenFor(userType: number): string {
    const payload = btoa(JSON.stringify({ token: { userType } }))
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');
    return `eyJhbGciOiJub25lIn0.${payload}.signature`;
  }

  function platformResponse(): PlatformPostLoginResponse {
    return {
      status: 200,
      data: {
        identity: {
          userMasterID: 37,
          admin: 2,
          role: 'PlatformSuperAdmin',
        },
        navigation: [],
      },
    };
  }

  beforeEach(() => {
    router = jasmine.createSpyObj<Router>('Router', ['navigate', 'createUrlTree']);
    platformPostLogin = jasmine.createSpyObj<PlatformPostLoginService>('PlatformPostLoginService', [
      'load',
    ]);
    guard = new LoginGuard(router, platformPostLogin);
  });

  afterEach(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('id');
  });

  it('redirects a validated Platform Super Admin to the provisioning dashboard', async () => {
    const dashboardTree = {} as UrlTree;
    localStorage.setItem('token', tokenFor(2));
    localStorage.setItem('id', '37');
    platformPostLogin.load.and.returnValue(of(platformResponse()));
    router.createUrlTree.and.returnValue(dashboardTree);

    const result = guard.canActivate(route, state);
    expect(isObservable(result)).toBeTrue();

    await expectAsync(firstValueFrom(result as Observable<boolean | UrlTree>)).toBeResolvedTo(
      dashboardTree,
    );
    expect(router.createUrlTree).toHaveBeenCalledWith([
      '/app',
      'superadminmenus',
      'superAdminMenu',
    ]);
  });

  it('keeps the employee auto-redirect unchanged for userType=0', async () => {
    localStorage.setItem('token', tokenFor(0));
    router.navigate.and.returnValue(Promise.resolve(true));

    await expectAsync(guard.canActivate(route, state) as Promise<boolean>).toBeResolvedTo(true);

    expect(router.navigate).toHaveBeenCalledWith(['/app/dashboards/analytics']);
    expect(platformPostLogin.load).not.toHaveBeenCalled();
  });
});
