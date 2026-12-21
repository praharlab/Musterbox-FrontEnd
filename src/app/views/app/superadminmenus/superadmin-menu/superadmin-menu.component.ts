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
