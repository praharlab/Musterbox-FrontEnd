import { Component, OnInit, OnDestroy, HostListener, ChangeDetectionStrategy } from '@angular/core';
import { Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { filter, map } from 'rxjs/operators';
import { SidebarService, ISidebar } from './sidebar.service';
import getMenu, { IMenuItem } from 'src/app/constants/menu';
import { Subscription } from 'rxjs';
import { UserRole } from 'src/app/shared/auth.roles';
import { AuthService } from 'src/app/shared/auth.service';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { ApiService } from 'src/app/services/api.service';
import { ConstantService } from 'src/app/services/constant.service';
import { environment } from 'src/environments/environment';
import { PlatformPostLoginService } from 'src/app/services/platform-post-login.service';

@Component({
    selector: 'app-sidebar',
    templateUrl: './sidebar.component.html',
    styleUrls: ['./sidebar.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
    standalone: false
})
export class SidebarComponent implements OnInit, OnDestroy {
  menuItems: IMenuItem[] = [];
  selectedParentMenu = '';
  viewingParentMenu = '';
  currentUrl: string;
  adminRoot = environment.adminRoot;

  sidebar: ISidebar;
  subscription: Subscription;
  closedCollapseList = [];

  currentUser = null;
  usertype: any;
  formdata: any = [];
  permissionLoadError = '';
  permissionEmptyMessage = '';

  constructor(
    private router: Router,
    private sidebarService: SidebarService,
    private activatedRoute: ActivatedRoute,
    private authService: AuthService,
    private spinner: NgxUiLoaderService,
    private api: ApiService,
    private constant: ConstantService,
    private platformPostLogin: PlatformPostLoginService,
  ) {
    this.authService.getUser().then((user) => {
      this.currentUser = user;
    });

    this.subscription = this.sidebarService.getSidebar().subscribe(
      (res) => {
        this.sidebar = res;
      },
      (err) => {
        console.error(`An error occurred: ${err.message}`);
      },
    );
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        map(() => this.activatedRoute),
        map((route) => {
          while (route.firstChild) {
            route = route.firstChild;
          }
          return route;
        }),
      )
      .subscribe((event) => {
        const path = this.router.url.split('?')[0];
        const paramtersLen = Object.keys(event.snapshot.params).length;
        const pathArr = path.split('/').slice(0, path.split('/').length - paramtersLen);
        this.currentUrl = pathArr.join('/');
      });

    router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        const { containerClassnames } = this.sidebar;
        this.selectMenu();
        this.toggle();
        this.sidebarService.setContainerClassnames(
          0,
          containerClassnames,
          this.sidebar.selectedMenuHasSubItems,
        );
        window.scrollTo(0, 0);
      });
  }

  ngOnInit() {
    this.spinner.startLoader('loader-02');
    this.usertype = +localStorage.getItem('usertype');
    if (this.usertype != 2 && this.usertype != 3 && this.usertype != 4) {
      const body = {
        userMasterID: localStorage.getItem('id'),
      };
      this.api
        .callApi(this.constant.GETPERMISSION, body, 'POST', true, false, true)
        .subscribe({
          next: (res: any) => {
            this.spinner.stopLoader('loader-02');
            if (!res || res.status !== 200 || !Array.isArray(res.data)) {
              this.permissionLoadError =
                res && res.message
                  ? res.message
                  : 'Unable to load your menu permissions. Please refresh and try again.';
              return;
            }

            const formdata = res.data;
            const permittedMenus = getMenu() || [];
            this.menuItems = permittedMenus;
            if (!formdata.length) {
              this.menuItems = [];
              this.permissionEmptyMessage =
                res.message ||
                'No application modules are currently assigned to your company.';
              return;
            }
            const menu = permittedMenus
              .filter(menu => {
                if (menu.subs) {
                  menu.subs = menu.subs
                    .filter(menu1 => formdata.some(x => x.formName === menu1.menu))
                    .map(menu1 => {
                      let matchedForm = formdata.find(x => x.formName === menu1.menu);
                      return {
                        ...menu1,
                        formMasterID: matchedForm ? matchedForm.formMasterID : null
                      };
                    });
                }

                let matchedForm = formdata.find(x => x.formName === menu.menu);
                if (matchedForm) {
                  menu.formMasterID = matchedForm.formMasterID;
                }

                return !!matchedForm;
              });
            this.menuItems = menu;
            if (!menu.length) {
              this.permissionEmptyMessage =
                'Your permissions do not match any available application menu.';
            }
          },
          error: (error) => {
            console.error('Tenant menu permissions could not be loaded.', error);
            this.menuItems = [];
            this.permissionLoadError =
              'Unable to load your menu permissions. Please refresh and try again.';
            this.spinner.stopLoader('loader-02');
          },
        });
    } else if (this.usertype == 2) {
      this.platformPostLogin.load().subscribe({
        next: (response) => {
          this.menuItems = this.platformPostLogin.toMenuItems(response);
          this.spinner.stopLoader('loader-02');
        },
        error: (error) => {
          console.error('Platform navigation could not be loaded.', error);
          this.menuItems = [];
          this.spinner.stopLoader('loader-02');
        },
      });
    } else if (this.usertype == 3) {
      this.menuItems = [
        {
          icon: 'assets/menuIcons/dashboardIcon.svg',
          label: 'menu.dashboards',
          menu: 'VisitPurpose',
          to: `${this.adminRoot}/dashboards/default`,
        },
        {
          icon: 'assets/menuIcons/companyIcon.svg',
          label: 'Company',
          menu: 'Company',
          to: `${this.adminRoot}/masters/company_master`,
        },
      ];
      this.spinner.stopLoader('loader-02');
    } else if (this.usertype == 4) {
      this.menuItems = [
        {
          icon: 'assets/menuIcons/companyIcon.svg',
          label: 'Company',
          menu: 'Company',
          to: `${this.adminRoot}/masters/company_master`,
        },
      ];
      this.spinner.stopLoader('loader-02');
    } else {
      this.permissionLoadError = 'Unable to identify the signed-in user type.';
      this.spinner.stopLoader('loader-02');
    }

    setTimeout(() => {
      this.selectMenu();
      const { containerClassnames } = this.sidebar;
      const nextClasses = this.getMenuClassesForResize(containerClassnames);
      this.sidebarService.setContainerClassnames(
        0,
        nextClasses.join(' '),
        this.sidebar.selectedMenuHasSubItems,
      );
      this.isCurrentMenuHasSubItem();
    }, 100);
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  selectMenu(): void {
    this.selectedParentMenu = this.findParentInPath(this.currentUrl) || '';
    this.isCurrentMenuHasSubItem();
  }

  findParentInPath(path): any {
    const foundedMenuItem = this.menuItems?.find((x) => x.to === path);
    if (!foundedMenuItem) {
      if (path.split('/').length > 1) {
        const pathArr = path.split('/');
        return this.findParentInPath(pathArr.slice(0, pathArr.length - 1).join('/'));
      } else {
        return undefined;
      }
    } else {
      return path;
    }
  }

  isCurrentMenuHasSubItem(): boolean {
    const { containerClassnames } = this.sidebar;

    const menuItem = this.menuItems?.find((x) => x.to === this.selectedParentMenu);
    const isCurrentMenuHasSubItem =
      menuItem && menuItem.subs && menuItem.subs.length > 0 ? true : false;
    if (isCurrentMenuHasSubItem !== this.sidebar.selectedMenuHasSubItems) {
      if (!isCurrentMenuHasSubItem) {
        this.sidebarService.setContainerClassnames(0, containerClassnames, false);
      } else {
        this.sidebarService.setContainerClassnames(0, containerClassnames, true);
      }
    }
    return isCurrentMenuHasSubItem;
  }

  changeSelectedParentHasNoSubmenu(parentMenu: string): void {
    const { containerClassnames } = this.sidebar;
    this.selectedParentMenu = parentMenu;
    this.viewingParentMenu = parentMenu;
    this.sidebarService.changeSelectedMenuHasSubItems(false);
    this.sidebarService.setContainerClassnames(0, containerClassnames, false);
  }

  openSubMenu(event: { stopPropagation: () => void }, menuItem: IMenuItem): void {
    if (event) {
      event.stopPropagation();
    }
    const { containerClassnames, menuClickCount } = this.sidebar;

    const selectedParent = menuItem.to;
    const hasSubMenu = menuItem.subs && menuItem.subs.length > 0;
    this.sidebarService.changeSelectedMenuHasSubItems(hasSubMenu);
    if (!hasSubMenu) {
      this.viewingParentMenu = selectedParent;
      this.selectedParentMenu = selectedParent;
      this.toggle();
    } else {
      const currentClasses = containerClassnames
        ? containerClassnames.split(' ').filter((x) => x !== '')
        : '';

      if (!currentClasses.includes('menu-mobile')) {
        if (
          currentClasses.includes('menu-sub-hidden') &&
          (menuClickCount === 2 || menuClickCount === 0)
        ) {
          this.sidebarService.setContainerClassnames(3, containerClassnames, hasSubMenu);
        } else if (
          currentClasses.includes('menu-hidden') &&
          (menuClickCount === 1 || menuClickCount === 3)
        ) {
          this.sidebarService.setContainerClassnames(2, containerClassnames, hasSubMenu);
        } else if (
          currentClasses.includes('menu-default') &&
          !currentClasses.includes('menu-sub-hidden') &&
          (menuClickCount === 1 || menuClickCount === 3)
        ) {
          this.sidebarService.setContainerClassnames(0, containerClassnames, hasSubMenu);
        }
      } else {
        this.sidebarService.addContainerClassname('sub-show-temporary', containerClassnames);
      }
      this.viewingParentMenu = selectedParent;
    }
  }

  toggle(): void {
    const { containerClassnames, menuClickCount } = this.sidebar;
    const currentClasses = containerClassnames.split(' ').filter((x) => x !== '');
    if (currentClasses.includes('menu-sub-hidden') && menuClickCount === 3) {
      this.sidebarService.setContainerClassnames(
        2,
        containerClassnames,
        this.sidebar.selectedMenuHasSubItems,
      );
    } else if (currentClasses.includes('menu-hidden') || currentClasses.includes('menu-mobile')) {
      if (!(menuClickCount === 1 && !this.sidebar.selectedMenuHasSubItems)) {
        this.sidebarService.setContainerClassnames(
          0,
          containerClassnames,
          this.sidebar.selectedMenuHasSubItems,
        );
      }
    }
  }

  toggleCollapse(id: string): void {
    if (this.closedCollapseList.includes(id)) {
      this.closedCollapseList = this.closedCollapseList.filter((x) => x !== id);
    } else {
      this.closedCollapseList.push(id);
    }
  }

  getMenuClassesForResize(classes: string): string[] {
    let nextClasses = classes.split(' ').filter((x: string) => x !== '');
    const windowWidth = window.innerWidth;

    if (windowWidth < this.sidebarService.menuHiddenBreakpoint) {
      nextClasses.push('menu-mobile');
    } else if (windowWidth < this.sidebarService.subHiddenBreakpoint) {
      nextClasses = nextClasses.filter((x: string) => x !== 'menu-mobile');
      if (nextClasses.includes('menu-default') && !nextClasses.includes('menu-sub-hidden')) {
        nextClasses.push('menu-sub-hidden');
      }
    } else {
      nextClasses = nextClasses.filter((x: string) => x !== 'menu-mobile');
      if (nextClasses.includes('menu-default') && nextClasses.includes('menu-sub-hidden')) {
        nextClasses = nextClasses.filter((x: string) => x !== 'menu-sub-hidden');
      }
    }
    return nextClasses;
  }

  @HostListener('document:click', ['$event'])
  handleDocumentClick(event): void {
    this.viewingParentMenu = '';
    this.selectMenu();
    this.toggle();
  }

  @HostListener('window:resize', ['$event'])
  handleWindowResize(event): void {
    if (event && !event.isTrusted) {
      return;
    }
    const { containerClassnames } = this.sidebar;
    const nextClasses = this.getMenuClassesForResize(containerClassnames);
    this.sidebarService.setContainerClassnames(
      0,
      nextClasses.join(' '),
      this.sidebar.selectedMenuHasSubItems,
    );
    this.isCurrentMenuHasSubItem();
  }

  menuClicked(e: MouseEvent): void {
    e.stopPropagation();
  }

  // eslint-disable-next-line @typescript-eslint/no-shadow
  filteredMenuItems(menuItems: IMenuItem[]): IMenuItem[] {
    return menuItems
      ? menuItems.filter((x) => !x.roles || (x.roles && x.roles.includes(this.currentUser.role)))
      : [];
  }

  addMenuClick(data) {
    const usertype = +localStorage.getItem('usertype');
    if (usertype != 0) return;
    let body = {
      userMasterID: localStorage.getItem('id'),
      formMasterID: data.formMasterID
    };

    this.api
      .callApi(this.constant.ADDMENUCLICK, body, 'POST', true, false, true)
      .subscribe((res: any) => { });
  }
}
