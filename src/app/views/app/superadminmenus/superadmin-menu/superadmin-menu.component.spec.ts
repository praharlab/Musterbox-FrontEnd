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
      label: 'Company onboarding',
      menu: 'Company',
      to: '/app/masters/company_master',
    },
    {
      icon: 'plans.svg',
      label: 'Product plans',
      menu: 'Product plans',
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
                      key: 'company-onboarding',
                      label: 'Company onboarding',
                      permissions: ['POST /companymaster/v1/add'],
                    },
                    {
                      key: 'product-plans',
                      label: 'Product plans',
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

  it('displays all three provisioning sections from the validated navigation', () => {
    expect(component.visible).toBeTrue();
    expect(component.mainArray.map((item) => item.label)).toEqual([
      'Company onboarding',
      'Product plans',
      'Company subscriptions',
    ]);
    expect(fixture.nativeElement.querySelectorAll('.card').length).toBe(3);
  });
});
