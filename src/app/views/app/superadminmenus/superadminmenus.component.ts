import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
} from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { ChunkService } from 'src/app/services/chunk.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-superadminmenus',
    templateUrl: './superadminmenus.component.html',
    styleUrls: ['./superadminmenus.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class SuperadminmenusComponent implements OnInit, OnDestroy {
  private readonly routerSubscription: Subscription;
  private loaderActive = false;

  constructor(
    private router: Router,
    private spinner: NgxUiLoaderService,
    private chunkService: ChunkService,
  ) {
    this.routerSubscription = this.router.events.subscribe((event) => {
      if (event instanceof NavigationStart) {
        this.loaderActive = true;
        this.spinner.start('loader');
      } else if (
        this.loaderActive &&
        (event instanceof NavigationEnd ||
          event instanceof NavigationCancel ||
          event instanceof NavigationError)
      ) {
        this.spinner.stop('loader');
        this.loaderActive = false;
      }
    });
  }
  ngOnInit(): void {}

  ngOnDestroy(): void {
    this.routerSubscription.unsubscribe();
    if (this.loaderActive) {
      this.spinner.stop('loader');
      this.loaderActive = false;
    }
  }
}
