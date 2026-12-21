import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { JwtPayload, jwtDecode } from 'jwt-decode';
import { CustomJwtPayload } from '../constants/loginGuardModel';
import { catchError, map } from 'rxjs/operators';
import { PlatformPostLoginService } from 'src/app/services/platform-post-login.service';

@Injectable({
  providedIn: 'root'
})
export class LoginGuard  {
  constructor(
    private router: Router,
    private platformPostLogin: PlatformPostLoginService,
  ) { }
  canActivate(
    next: ActivatedRouteSnapshot,
    state: RouterStateSnapshot): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
    // return true;

    const token = localStorage.getItem('token');
    if (token) {
      const decodedToken = jwtDecode<CustomJwtPayload>(token).token;
      if (decodedToken && decodedToken.userType != null) {
        if (decodedToken.userType == '0' || decodedToken.userType == '1') {
          return this.router.navigate(['/app/dashboards/analytics']);
        } else if (decodedToken.userType == '2') {
          return this.platformPostLogin.load().pipe(
            map((platformAccess) => {
              if (
                String(platformAccess.data.identity.userMasterID) !==
                String(localStorage.getItem('id'))
              ) {
                return true;
              }
              return this.router.createUrlTree([
                '/app',
                'superadminmenus',
                'superAdminMenu',
              ]);
            }),
            catchError((error) => {
              console.error('Platform post-login access could not be validated.', error);
              return of(true);
            }),
          );
        } else if (decodedToken.userType == '3') {
          return this.router.navigate(['/app/dashboards']);
        } else if (decodedToken.userType == '4') {
          return this.router.navigate(['/app/masters/company_master']);
        }
      }
      else {
        return true;
      }
    } else {
      return true;
    }

  }

}