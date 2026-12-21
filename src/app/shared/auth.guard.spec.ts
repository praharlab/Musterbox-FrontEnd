import { ActivatedRouteSnapshot, Router, RouterStateSnapshot } from '@angular/router';
import { of } from 'rxjs';
import { AuthService } from './auth.service';
import { UserRole } from './auth.roles';
import { AuthGuard } from './auth.guard';
import {
  PlatformPostLoginResponse,
  PlatformPostLoginService,
} from 'src/app/services/platform-post-login.service';

describe('AuthGuard platform access', () => {
  let guard: AuthGuard;
  let authService: jasmine.SpyObj<AuthService>;
  let router: jasmine.SpyObj<Router>;
  let platformPostLogin: jasmine.SpyObj<PlatformPostLoginService>;

  const route = new ActivatedRouteSnapshot();
  route.data = { roles: [UserRole.Admin, UserRole.Editor] };
  const state = {
    url: '/app/superadminmenus/superAdminMenu',
  } as RouterStateSnapshot;

  function platformResponse(userMasterID: number): PlatformPostLoginResponse {
    return {
      status: 200,
      data: {
        identity: {
          userMasterID,
          admin: 2,
          role: 'PlatformSuperAdmin',
        },
        navigation: [],
      },
    };
  }

  beforeEach(() => {
    authService = jasmine.createSpyObj<AuthService>('AuthService', ['getUser']);
    router = jasmine.createSpyObj<Router>('Router', ['navigate']);
    platformPostLogin = jasmine.createSpyObj<PlatformPostLoginService>('PlatformPostLoginService', [
      'load',
    ]);
    guard = new AuthGuard(authService, router, platformPostLogin);
  });

  afterEach(() => {
    localStorage.removeItem('usertype');
    localStorage.removeItem('id');
    localStorage.removeItem('token');
  });

  it('authorizes admin=2 through the validated PlatformSuperAdmin identity', async () => {
    localStorage.setItem('usertype', '2');
    localStorage.setItem('id', '37');
    platformPostLogin.load.and.returnValue(of(platformResponse(37)));

    await expectAsync(guard.canActivate(route, state)).toBeResolvedTo(true);

    expect(platformPostLogin.load).toHaveBeenCalled();
    expect(authService.getUser).not.toHaveBeenCalled();
  });

  it('rejects a PlatformSuperAdmin response for a different stored identity', async () => {
    localStorage.setItem('usertype', '2');
    localStorage.setItem('id', '37');
    platformPostLogin.load.and.returnValue(of(platformResponse(99)));
    router.navigate.and.returnValue(Promise.resolve(true));

    await expectAsync(guard.canActivate(route, state)).toBeResolvedTo(false);

    expect(router.navigate).toHaveBeenCalledWith(['/user/login']);
  });

  it('preserves the existing role check for non-platform users', async () => {
    localStorage.setItem('usertype', '3');
    authService.getUser.and.returnValue(
      Promise.resolve({
        role: UserRole.Admin,
      } as Awaited<ReturnType<AuthService['getUser']>>),
    );

    await expectAsync(guard.canActivate(route, state)).toBeResolvedTo(true);

    expect(platformPostLogin.load).not.toHaveBeenCalled();
  });
});
