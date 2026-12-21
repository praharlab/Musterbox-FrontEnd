import { Component, OnInit, OnDestroy, Renderer2, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { AppNotificationService, NotificationType } from 'src/app/services/app-notification.service';
import { Router } from '@angular/router';
import { environment } from 'src/environments/environment';
import { ApiService } from 'src/app/services/api.service';
import { ConstantService } from 'src/app/services/constant.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { ChatNotificationCountService } from 'src/app/services/chat-notification-count.service';
import { labelUtils } from 'src/app/constants/labelUtils';
import { PlatformPostLoginService } from 'src/app/services/platform-post-login.service';

@Component({
    selector: 'app-login',
    templateUrl: './login.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class LoginComponent implements OnInit, OnDestroy {
  @ViewChild('loginForm') loginForm: NgForm;
  buttonDisabled = false;
  buttonState = '';
  showPassword: boolean = false;

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }
  LoginPageLabel: any = labelUtils.LoginPageLabel
  constructor(
    private renderer: Renderer2,
    private spinner: NgxUiLoaderService,
    private notifications: AppNotificationService,
    private router: Router,
    private api: ApiService,
    private constant: ConstantService,
    private chatNotificationCountService: ChatNotificationCountService,
    private platformPostLogin: PlatformPostLoginService,
  ) { }

  ngOnInit(): void {
    // The shared auth shell wraps every /user route in a Bootstrap .container,
    // which boxes the split-screen layout in and clips it on small viewports.
    // This class lets the login view run edge to edge without affecting the
    // other auth pages, which are meant to stay centred cards.
    this.renderer.addClass(document.body, 'login-fullbleed');
    this.chatNotificationCountService.logout();
    this.chatNotificationCountService.chatBotHide();
    sessionStorage.clear();
  }

  ngOnDestroy(): void {
    this.renderer.removeClass(document.body, 'login-fullbleed');
  }

  onSubmit(): void {
    if (!this.loginForm.valid) {
      return;
    }

    this.spinner.start();
    this.buttonDisabled = true;
    this.buttonState = 'show-spinner';
    let body = this.loginForm.value;
    this.api.callApi(this.constant.LOGIN, body, 'POST', true, false, false).subscribe(
      (res: any) => {
        const user = res?.data;
        if (
          res?.status !== 200 ||
          !user ||
          typeof user !== 'object' ||
          Array.isArray(user)
        ) {
          this.handleError(res?.message || 'Invalid login response. Please try again.');
          this.buttonDisabled = false;
          this.buttonState = '';
          this.spinner.stop();
          return;
        }

        const isPasswordReset = user.resetpassword == 1;
        if (
          user.usermasterid == null ||
          !user.token ||
          (!isPasswordReset && user.admin == null)
        ) {
          this.handleError('Login response is incomplete. Please try again or contact support.');
          this.buttonDisabled = false;
          this.buttonState = '';
          this.spinner.stop();
          return;
        }

        if (isPasswordReset) {
          // localStorage.setItem('user', JSON.stringify(user));
          sessionStorage.setItem('resetToken', user.token);
          localStorage.setItem('resetID', user.usermasterid);
          // localStorage.setItem('company_id', user.companyMasterID);
          // localStorage.setItem('childcompany', user.childcompany);
          // localStorage.setItem('usertype', user.admin);

          // environment.permission=user.permission;
          // localStorage.setItem(
          //   'permission',
          //   JSON.stringify(user.permission),
          // )
          this.notifications.create('Done', 'Please reset your password', NotificationType.Bare, {
            theClass: 'outline primary',
            timeOut: 2000,
            showProgressBar: true,
          });

          setTimeout(() => {
            // this.router.navigate(['app/dashboards']);
            this.buttonDisabled = false;
            this.buttonState = '';
            this.router.navigate(['user/resetpassword']).then(() => {
              // window.location.reload()
              this.spinner.stop();
            });
          }, 2000);
        } else if (user.admin == 2) {
          this.platformPostLogin.load(user.token).subscribe(
            (platformAccess) => {
              if (
                String(platformAccess.data.identity.userMasterID) !==
                String(user.usermasterid)
              ) {
                this.platformPostLogin.clear();
                this.handleError('Platform access could not be initialized. Please try again.');
                this.buttonDisabled = false;
                this.buttonState = '';
                this.spinner.stop();
                return;
              }

              localStorage.setItem('user', JSON.stringify(user));
              localStorage.setItem('token', user.token);
              localStorage.setItem('id', user.usermasterid);
              localStorage.setItem('usertype', user.admin);
              localStorage.setItem('company_id', user.companyMasterID);

              this.router
                .navigate(['/app', 'superadminmenus', 'superAdminMenu'])
                .then(
                  (navigated) => {
                    if (!navigated) {
                      this.handleError(
                        'Platform dashboard navigation was blocked.',
                      );
                    }
                    this.buttonDisabled = false;
                    this.buttonState = '';
                    this.spinner.stop();
                  },
                  (error) => {
                    console.error(
                      'Platform dashboard navigation failed.',
                      error,
                    );
                    this.handleError(
                      'Unable to open the Platform Super Admin dashboard.',
                    );
                    this.buttonDisabled = false;
                    this.buttonState = '';
                    this.spinner.stop();
                  },
                );
            },
            () => {
              this.platformPostLogin.clear();
              this.handleError('Platform access could not be initialized. Please try again.');
              this.buttonDisabled = false;
              this.buttonState = '';
              this.spinner.stop();
            },
          );
        } else if (user.admin == 3) {
          localStorage.setItem('user', JSON.stringify(user));
          localStorage.setItem('token', user.token);
          localStorage.setItem('id', user.usermasterid);
          localStorage.setItem('usertype', user.admin);
          localStorage.setItem('company_id', user.companyMasterID);

          this.router.navigate(['app/dashboards/default']).then(() => {
            this.buttonDisabled = false;
            this.buttonState = '';
            this.spinner.stop();
          });
        } else if (user.admin == 4) {
          localStorage.setItem('user', JSON.stringify(user));
          localStorage.setItem('token', user.token);
          localStorage.setItem('id', user.usermasterid);
          localStorage.setItem('usertype', user.admin);
          localStorage.setItem('company_id', user.companyMasterID);

          this.router.navigate(['app/masters/company_master']).then(() => {
            this.buttonDisabled = false;
            this.buttonState = '';
            this.spinner.stop();
          });
        } else {
          localStorage.setItem('user', JSON.stringify(user));
          localStorage.setItem('token', user.token);
          localStorage.setItem('id', user.usermasterid);
          localStorage.setItem('company_id', user.companyMasterID);
          localStorage.setItem('childcompany', user.childcompany);
          localStorage.setItem('usertype', user.admin);

          this.router.navigate(['app/dashboards/analytics']).then(() => {
            this.buttonDisabled = false;
            this.buttonState = '';
          });
        }
      },
      (err) => {
        this.handleError('Something Went Wrong!');
        this.buttonDisabled = false;
        this.buttonState = '';
        this.spinner.stop();
      },
    );
  }

  private handleError(message: any) {
    this.notifications.create('Error', message, NotificationType.Error, {
      theClass: 'outline primary',
      timeOut: 3000,
      showProgressBar: false,
    });
  }
}
