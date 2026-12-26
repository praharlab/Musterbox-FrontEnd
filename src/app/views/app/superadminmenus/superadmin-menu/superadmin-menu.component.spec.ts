import { NO_ERRORS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { SuperadminMenuComponent } from './superadmin-menu.component';
import { PlatformPostLoginService } from 'src/app/services/platform-post-login.service';
import { of } from 'rxjs';

describe('SuperadminMenuComponent', () => {
  let component: SuperadminMenuComponent;
  let fixture: ComponentFixture<SuperadminMenuComponent>;
  const menuItems = [
    {
      icon: 'company.svg',
      label: 'Companies',
      menu: 'Companies',
      to: '/app/masters/company_master',
    },
    {
      icon: 'company.svg',
      label: 'Company onboarding',
      menu: 'Company onboarding',
      to: '/app/superadminmenus/company_onboarding',
    },
    {
      icon: 'plans.svg',
      label: 'Products & Plans',
      menu: 'Products & Plans',
      to: '/app/superadminmenus/product_master',
    },
    {
      icon: 'subscriptions.svg',
      label: 'Company subscriptions',
      menu: 'Company subscriptions',
      to: '/app/superadminmenus/company_subscription',
    },
  ];

  beforeEach(waitForAsync(() => {
    localStorage.setItem('usertype', '2');
    TestBed.configureTestingModule({
      declarations: [SuperadminMenuComponent],
      schemas: [NO_ERRORS_SCHEMA],
      providers: [
        {
          provide: PlatformPostLoginService,
          useValue: {
            load: () =>
              of({
                status: 200,
                data: {
                  identity: {
                    userMasterID: 37,
                    admin: 2,
                    role: 'PlatformSuperAdmin',
                  },
                  navigation: [
                    {
                      key: 'company-management',
                      label: 'Companies',
                      permissions: ['POST /companymaster/v1/getalldata'],
                    },
                    {
                      key: 'company-onboarding',
                      label: 'Company onboarding',
                      permissions: ['POST /companymaster/v1/add'],
                    },
                    {
                      key: 'product-plans',
                      label: 'Products & Plans',
                      permissions: ['POST /productmaster/v1/add'],
                    },
                    {
                      key: 'company-subscriptions',
                      label: 'Company subscriptions',
                      permissions: ['POST /subscription/v1/add'],
                    },
                  ],
                },
              }),
            toMenuItems: () => menuItems,
          },
        },
      ],
    }).compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SuperadminMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.removeItem('usertype');
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('displays active platform sections and module management', () => {
    expect(component.visible).toBeTrue();
    expect(component.mainArray.map((item) => item.label)).toEqual([
      'Companies',
      'Company onboarding',
      'Products & Plans',
      'Company subscriptions',
    ]);
    expect(fixture.nativeElement.querySelectorAll('.workspace-card').length).toBe(5);
  });
});
