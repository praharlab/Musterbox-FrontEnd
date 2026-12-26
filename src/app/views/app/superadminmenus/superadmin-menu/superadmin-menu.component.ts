import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { PlatformPostLoginService } from 'src/app/services/platform-post-login.service';

@Component({
  selector: 'app-superadmin-menu',
  templateUrl: './superadmin-menu.component.html',
  styleUrls: ['./superadmin-menu.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class SuperadminMenuComponent implements OnInit {
  visible = false;
  mainArray = [];
  errorMessage = '';

  constructor(private platformPostLogin: PlatformPostLoginService) {}

  descriptionFor(item: any): string {
    switch (item.menu) {
      case 'Companies':
        return 'Review company records and manage active status.';
      case 'Company onboarding':
        return 'Create a company or complete setup for an existing one.';
      case 'Products & Plans':
        return 'Maintain products, plan limits and their feature entitlements.';
      case 'Company subscriptions':
        return 'Review and administer company subscription periods and limits.';
      default:
        return 'Open this platform administration area.';
    }
  }

  ngOnInit(): void {
    if (Number(localStorage.getItem('usertype')) !== 2) {
      return;
    }

    this.platformPostLogin.load().subscribe({
      next: (response) => {
        this.visible = true;
        this.mainArray = this.platformPostLogin.toMenuItems(response);
      },
      error: (error) => {
        console.error('Platform dashboard could not be loaded.', error);
        this.visible = true;
        this.errorMessage = 'Platform provisioning access could not be loaded.';
      },
    });
  }
}
