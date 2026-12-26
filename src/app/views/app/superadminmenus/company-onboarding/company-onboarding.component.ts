import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ApiService } from 'src/app/services/api.service';
import { ConstantService } from 'src/app/services/constant.service';

@Component({
  selector: 'app-company-onboarding',
  templateUrl: './company-onboarding.component.html',
  styleUrls: ['./company-onboarding.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class CompanyOnboardingComponent implements OnInit {
  mode: 'new' | 'recovery' = 'new';
  options: any = {
    products: [],
    companyTypes: [],
    stages: [],
    companies: [],
  };
  company: any = {
    companyName: '',
    companyAddress: '',
    companyWebsite: '',
    companyEmail: '',
    companyTypeid: '',
    CompanyServiceStatusID: '',
    cityMasterID: '',
  };
  firstAdmin: any = {
    firstName: '',
    middleName: '',
    lastName: '',
    userNumber: '',
    email: '',
    password: '',
  };
  productMasterID: number | null = null;
  selectedProduct: any = null;
  selectedModuleIDs: number[] = [];
  companyMasterID: number | null = null;
  companySearch = '';
  filteredCompanies: any[] = [];
  selectedCompany: any = null;
  startDate = '';
  endDate = '';
  totalUser: number | null = null;
  totalTracking: number | null = null;
  confirmPassword = '';
  operationalConfiguration: any = {
    employeeCodeType: '',
    employeeCodePattern: '',
    expenseDatePicker: '',
    tdsdeduction: false,
    setUpTime: null,
  };
  countries: any[] = [];
  states: any[] = [];
  cities: any[] = [];
  locationError = '';
  loading = true;
  locationLoading = false;
  submitting = false;
  errorMessage = '';
  successMessage = '';
  activatedCompanyMasterID: number | null = null;
  fieldErrors: { [key: string]: string } = {};

  constructor(
    private api: ApiService,
    private constant: ConstantService,
  ) {}

  get needsFirstAdmin(): boolean {
    return this.mode === 'new' || !this.selectedCompany?.hasAdmin;
  }

  ngOnInit(): void {
    if (Number(localStorage.getItem('usertype')) !== 2) {
      this.errorMessage = 'Only Platform Super Admin can onboard companies.';
      this.loading = false;
      return;
    }

    this.api
      .callApi(
        this.constant.COMPANYONBOARDINGOPTIONS,
        {},
        'GET',
        true,
        false,
        true,
      )
      .subscribe({
        next: (response: any) => {
          if (response.status !== 200) {
            this.errorMessage =
              response.message || 'Onboarding options could not be loaded.';
          } else {
            this.options = response.data;
            this.filteredCompanies = this.options.companies || [];
          }
          this.loading = false;
        },
        error: (error: any) => {
          this.errorMessage = this.readError(error);
          this.loading = false;
        },
      });

    this.loadCountries();
    const now = new Date();
    this.startDate = this.formatDate(now);
    now.setFullYear(now.getFullYear() + 1);
    this.endDate = this.formatDate(now);
  }

  get filteredCompanyCount(): number {
    return this.filteredCompanies.length;
  }

  onModeChange(): void {
    this.errorMessage = '';
    this.fieldErrors = {};
    if (this.mode === 'new') {
      this.selectedCompany = null;
      this.companyMasterID = null;
    }
  }

  filterCompanies(): void {
    const query = this.companySearch.trim().toLocaleLowerCase();
    this.filteredCompanies = (this.options.companies || []).filter(
      (company: any) =>
        !query ||
        String(company.companyName || '')
          .toLocaleLowerCase()
          .includes(query) ||
        String(company.companyMasterID).includes(query),
    );
  }

  isCompanyActive(company: any): boolean {
    return Number(company?.status) === 1;
  }

  selectExistingCompany(): void {
    this.errorMessage = '';
    this.fieldErrors = {};
    this.selectedCompany =
      (this.options.companies || []).find(
        (company: any) =>
          Number(company.companyMasterID) === Number(this.companyMasterID),
      ) || null;
    if (!this.selectedCompany) {
      this.company = {};
      return;
    }

    this.company = { ...this.selectedCompany };
    if (Number(this.selectedCompany.status) !== 1) {
      this.fieldErrors.companyMasterID =
        'Only active companies can be recovered. Activate the company first.';
    }
    this.api
      .callApi(
        `${this.constant.COMPANYONBOARDINGCOMPANY}${this.selectedCompany.companyMasterID}`,
        {},
        'GET',
        true,
        false,
        true,
      )
      .subscribe({
        next: (response: any) => {
          if (response.status !== 200 || !response.data) {
            this.errorMessage =
              response.message || 'Company information could not be loaded.';
            return;
          }
          this.company = { ...this.company, ...response.data };
          if (this.company.cityMasterID) {
            this.loadExistingCity(this.company.cityMasterID);
          }
        },
        error: (error: any) => {
          this.errorMessage = this.readError(error);
        },
      });
  }

  onCountryChange(): void {
    this.company.stateMasterID = '';
    this.company.cityMasterID = '';
    this.states = [];
    this.cities = [];
    if (!this.company.countryMasterID) {
      return;
    }
    this.locationLoading = true;
    this.api
      .callApi(
        `${this.constant.GETSTATEBYCOUNTRY}${this.company.countryMasterID}`,
        {},
        'GET',
        false,
        false,
        false,
      )
      .subscribe({
        next: (response: any) => {
          this.states = response.data || [];
          this.locationLoading = false;
        },
        error: (error: any) => {
          this.locationError = this.readError(error);
          this.locationLoading = false;
        },
      });
  }

  onStateChange(): void {
    this.company.cityMasterID = '';
    this.cities = [];
    if (!this.company.stateMasterID) {
      return;
    }
    this.locationLoading = true;
    this.api
      .callApi(
        `${this.constant.GETCITYBYSTATE}${this.company.stateMasterID}`,
        {},
        'GET',
        false,
        false,
        false,
      )
      .subscribe({
        next: (response: any) => {
          this.cities = response.data || [];
          this.locationLoading = false;
        },
        error: (error: any) => {
          this.locationError = this.readError(error);
          this.locationLoading = false;
        },
      });
  }

  onProductChange(): void {
    this.selectedProduct =
      this.options.products.find(
        (product: any) =>
          Number(product.productMasterID) === Number(this.productMasterID),
      ) || null;
    this.totalUser = this.selectedProduct
      ? Number(this.selectedProduct.totalUser)
      : null;
    this.totalTracking = this.selectedProduct
      ? Number(this.selectedProduct.totalTracking)
      : null;
    this.selectedModuleIDs = this.selectedProduct
      ? this.selectedProduct.modules.map((module: any) =>
          Number(module.formMasterID),
        )
      : [];
  }

  isModuleSelected(formMasterID: number): boolean {
    return this.selectedModuleIDs.includes(Number(formMasterID));
  }

  toggleModule(formMasterID: number, checked: boolean): void {
    const moduleID = Number(formMasterID);
    this.selectedModuleIDs = checked
      ? [...new Set([...this.selectedModuleIDs, moduleID])]
      : this.selectedModuleIDs.filter((selectedID) => selectedID !== moduleID);
  }

  activate(): void {
    this.errorMessage = '';
    this.fieldErrors = {};
    if (this.submitting) {
      return;
    }
    if (Number(localStorage.getItem('usertype')) !== 2) {
      this.errorMessage = 'Only Platform Super Admin can onboard companies.';
      return;
    }
    if (!this.selectedProduct) {
      this.fieldErrors.productMasterID = 'Select an active product and plan.';
    }
    if (this.mode === 'new') {
      if (!String(this.company.companyName || '').trim()) {
        this.fieldErrors.companyName = 'Company name is required.';
      }
      if (!String(this.company.companyAddress || '').trim()) {
        this.fieldErrors.companyAddress = 'Company address is required.';
      }
      if (!this.company.companyTypeid) {
        this.fieldErrors.companyTypeid = 'Select a company type or industry.';
      }
    } else {
      if (
        !Number.isSafeInteger(Number(this.companyMasterID)) ||
        Number(this.companyMasterID) <= 0 ||
        !this.selectedCompany
      ) {
        this.fieldErrors.companyMasterID = 'Select an existing company.';
      } else if (Number(this.selectedCompany.status) !== 1) {
        this.fieldErrors.companyMasterID =
          'Only active companies can be recovered. Activate the company first.';
      } else if (this.selectedCompany.subscription) {
        this.fieldErrors.companyMasterID =
          'This company already has an active subscription.';
      }
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (
      this.needsFirstAdmin &&
      !String(this.firstAdmin.firstName || '').trim()
    ) {
      this.fieldErrors.firstName = 'First name is required.';
    }
    if (
      this.needsFirstAdmin &&
      !String(this.firstAdmin.lastName || '').trim()
    ) {
      this.fieldErrors.lastName = 'Last name is required.';
    }
    if (
      this.needsFirstAdmin &&
      !String(this.firstAdmin.userNumber || '').trim()
    ) {
      this.fieldErrors.userNumber = 'Mobile number is required.';
    }
    if (
      this.needsFirstAdmin &&
      (typeof this.firstAdmin.password !== 'string' ||
        !this.firstAdmin.password.trim() ||
        this.firstAdmin.password.length > 128)
    ) {
      this.fieldErrors.password =
        'Enter a non-empty initial password (maximum 128 characters).';
    }
    if (
      this.needsFirstAdmin &&
      this.firstAdmin.password !== this.confirmPassword
    ) {
      this.fieldErrors.confirmPassword = 'The passwords do not match.';
    }
    if (
      this.firstAdmin.email &&
      !emailPattern.test(this.firstAdmin.email)
    ) {
      this.fieldErrors.adminEmail = 'Enter a valid administrator email.';
    }
    if (
      this.mode === 'new' &&
      this.company.companyEmail &&
      !emailPattern.test(this.company.companyEmail)
    ) {
      this.fieldErrors.companyEmail = 'Enter a valid company email.';
    }
    if (
      !this.startDate ||
      !this.endDate ||
      this.endDate <= this.startDate
    ) {
      this.fieldErrors.endDate =
        'The subscription end date must be after its start date.';
    }
    if (
      !this.selectedProduct ||
      this.totalUser === null ||
      this.totalTracking === null ||
      !Number.isSafeInteger(Number(this.totalUser)) ||
      !Number.isSafeInteger(Number(this.totalTracking)) ||
      Number(this.totalUser) < 0 ||
      Number(this.totalUser) > Number(this.selectedProduct.totalUser) ||
      Number(this.totalTracking) < 0 ||
      Number(this.totalTracking) > Number(this.selectedProduct.totalTracking)
    ) {
      this.fieldErrors.limits =
        'User and tracking limits must be within the selected plan limits.';
    }
    if (Object.keys(this.fieldErrors).length) {
      this.errorMessage = 'Review the highlighted fields before continuing.';
      return;
    }

    const payload: any = {
      productMasterID: this.productMasterID,
      startDate: this.startDate,
      endDate: this.endDate,
      totalUser: Number(this.totalUser),
      totalTracking: Number(this.totalTracking),
      moduleFormMasterIDs: this.selectedModuleIDs,
      operationalConfiguration: this.operationalConfiguration,
    };
    if (this.needsFirstAdmin) {
      payload.firstAdmin = this.firstAdmin;
    }
    if (this.mode === 'new') {
      payload.company = this.company;
    } else {
      payload.companyMasterID = Number(this.companyMasterID);
    }

    this.submitting = true;
    this.api
      .callApi(this.constant.ONBOARDCOMPANY, payload, 'POST', true, false, true)
      .subscribe({
        next: (response: any) => {
          this.submitting = false;
          if (response.status !== 200) {
            this.errorMessage =
              response.message || 'Company onboarding failed.';
            return;
          }
          this.activatedCompanyMasterID = response.data.companyMasterID;
          this.successMessage = response.message;
          this.firstAdmin.password = '';
          this.confirmPassword = '';
        },
        error: (error: any) => {
          this.submitting = false;
          this.errorMessage = this.readError(error);
        },
      });
  }

  private loadCountries(): void {
    this.api
      .callApi(
        this.constant.GETCOUNTRYDATA,
        { page: '', limit: '' },
        'POST',
        false,
        false,
        false,
      )
      .subscribe({
        next: (response: any) => {
          this.countries = response.data || [];
        },
        error: (error: any) => {
          this.locationError = this.readError(error);
        },
      });
  }

  private loadExistingCity(cityMasterID: number): void {
    this.api
      .callApi(
        `${this.constant.GETCITYBYID}${cityMasterID}`,
        {},
        'GET',
        false,
        false,
        false,
      )
      .subscribe({
        next: (cityResponse: any) => {
          const city = cityResponse.data;
          if (!city) {
            return;
          }
          this.company.stateMasterID = city.stateMasterID;
          this.company.cityMasterID = city.cityMasterID;
          this.api
            .callApi(
              `${this.constant.GETSTATEBYID}${city.stateMasterID}`,
              {},
              'GET',
              false,
              false,
              false,
            )
            .subscribe({
              next: (stateResponse: any) => {
                const state = stateResponse.data;
                if (!state) {
                  return;
                }
                this.company.countryMasterID = state.countryMasterID;
                this.states = [];
                this.cities = [];
                this.api
                  .callApi(
                    `${this.constant.GETSTATEBYCOUNTRY}${state.countryMasterID}`,
                    {},
                    'GET',
                    false,
                    false,
                    false,
                  )
                  .subscribe({
                    next: (response: any) => {
                      this.states = response.data || [];
                    },
                    error: (error: any) => {
                      this.locationError = this.readError(error);
                    },
                  });
                this.api
                  .callApi(
                    `${this.constant.GETCITYBYSTATE}${city.stateMasterID}`,
                    {},
                    'GET',
                    false,
                    false,
                    false,
                  )
                  .subscribe({
                    next: (response: any) => {
                      this.cities = response.data || [];
                    },
                    error: (error: any) => {
                      this.locationError = this.readError(error);
                    },
                  });
              },
              error: (error: any) => {
                this.locationError = this.readError(error);
              },
            });
        },
        error: (error: any) => {
          this.locationError = this.readError(error);
        },
      });
  }

  private formatDate(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate(),
    ).padStart(2, '0')}`;
  }

  private readError(error: any): string {
    return (
      error?.error?.message ||
      error?.error?.msg ||
      error?.message ||
      'The request failed. Please try again.'
    );
  }
}
