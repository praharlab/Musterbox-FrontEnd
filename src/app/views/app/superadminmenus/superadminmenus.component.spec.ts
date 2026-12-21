import {
  NavigationCancel,
  NavigationEnd,
  NavigationError,
  NavigationStart,
  Router,
  Scroll,
} from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { Subject } from 'rxjs';
import { ChunkService } from 'src/app/services/chunk.service';
import { SuperadminmenusComponent } from './superadminmenus.component';

describe('SuperadminmenusComponent route loader', () => {
  let component: SuperadminmenusComponent;
  let events: Subject<any>;
  let spinner: jasmine.SpyObj<NgxUiLoaderService>;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    events = new Subject<any>();
    router = jasmine.createSpyObj<Router>('Router', [], {
      events: events.asObservable(),
    });
    spinner = jasmine.createSpyObj<NgxUiLoaderService>(
      'NgxUiLoaderService',
      ['start', 'stop'],
    );
    component = new SuperadminmenusComponent(
      router,
      spinner,
      new ChunkService(router),
    );
  });

  it('starts at NavigationStart and ignores events after NavigationEnd', () => {
    events.next(new NavigationStart(1, '/app/superadminmenus/superAdminMenu'));
    events.next(
      new NavigationEnd(
        1,
        '/app/superadminmenus/superAdminMenu',
        '/app/superadminmenus/superAdminMenu',
      ),
    );
    events.next(
      new Scroll(
        new NavigationEnd(
          1,
          '/app/superadminmenus/superAdminMenu',
          '/app/superadminmenus/superAdminMenu',
        ),
        null,
        null,
      ),
    );

    expect(spinner.start).toHaveBeenCalledOnceWith('loader');
    expect(spinner.stop).toHaveBeenCalledOnceWith('loader');
    component.ngOnDestroy();
  });

  it('stops the loader when navigation is canceled or errors', () => {
    events.next(new NavigationStart(1, '/app/superadminmenus/product_master'));
    events.next(
      new NavigationCancel(
        1,
        '/app/superadminmenus/product_master',
        'guard rejected',
      ),
    );
    events.next(new NavigationStart(2, '/app/superadminmenus/product_master'));
    events.next(
      new NavigationError(
        2,
        '/app/superadminmenus/product_master',
        new Error('chunk failed'),
      ),
    );

    expect(spinner.start).toHaveBeenCalledTimes(2);
    expect(spinner.stop).toHaveBeenCalledTimes(2);
    component.ngOnDestroy();
  });

  it('stops a pending loader when the component is destroyed', () => {
    events.next(new NavigationStart(1, '/app/superadminmenus/product_master'));

    component.ngOnDestroy();

    expect(spinner.stop).toHaveBeenCalledOnceWith('loader');
  });
});
