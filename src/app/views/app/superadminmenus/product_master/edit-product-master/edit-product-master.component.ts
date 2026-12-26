import { Component, OnInit, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { Router } from '@angular/router';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { AppNotificationService, NotificationType } from 'src/app/services/app-notification.service';
import { ApiService } from 'src/app/services/api.service';
import { ConstantService } from 'src/app/services/constant.service';
import { FormValueStorageService } from 'src/app/services/form-value-storage.service';
import { environment } from 'src/environments/environment';

interface ProductOperation {
  operationID: number;
  operationName: string;
  selected: boolean;
}

interface ProductModule {
  formMasterID: number;
  formName: string;
  description: string | null;
  parentFormMasterID: number | null;
  parentName: string | null;
  operations: ProductOperation[];
}

@Component({
  selector: 'app-edit-product-master',
  templateUrl: './edit-product-master.component.html',
  styleUrls: ['./edit-product-master.component.scss'],
  changeDetection: ChangeDetectionStrategy.Eager,
  standalone: false,
})
export class EditProductMasterComponent implements OnInit {
  @ViewChild('addcomp') addcomp: NgForm;

  adminRoot = environment.adminRoot;
  formValue: any;
  companydata: any;
  modules: ProductModule[] = [];
  initialPermissionKeys: string[] = [];
  loading = true;
  isSubmitting = false;
  loadError = '';
  reconcileExistingCompanies = false;

  constructor(
    private spinner: NgxUiLoaderService,
    private router: Router,
    private notifications: AppNotificationService,
    private api: ApiService,
    private constant: ConstantService,
    private formValueStorageService: FormValueStorageService,
  ) {}

  get entitlementsChanged(): boolean {
    const current = this.selectedPermissionKeys();
    return (
      current.length !== this.initialPermissionKeys.length ||
      current.some((permission, index) => permission !== this.initialPermissionKeys[index])
    );
  }

  ngOnInit(): void {
    this.formValue = this.formValueStorageService.getData();
    const productID = Number(
      this.formValue &&
        this.formValue.ListProductMasterComponent &&
        this.formValue.ListProductMasterComponent.id,
    );
    if (!Number.isSafeInteger(productID) || productID <= 0) {
      this.loadError = 'Select a product from the product list before editing.';
      this.loading = false;
      return;
    }

    this.spinner.start('edit-product');
    forkJoin({
      modules: this.api.callApi(
        this.constant.GETPRODUCTMODULES,
        {},
        'GET',
        true,
        false,
        true,
      ),
      product: this.api.callApi(
        this.constant.VIEWPRODUCTDATA + productID,
        {},
        'GET',
        true,
        false,
        true,
      ),
    }).subscribe({
      next: (responses: any) => {
        if (
          responses.modules.status !== 200 ||
          !Array.isArray(responses.modules.data) ||
          responses.product.status !== 200 ||
          !responses.product.data
        ) {
          this.loadError =
            responses.product.message ||
            responses.modules.message ||
            'Unable to load product details and supported permissions.';
          this.loading = false;
          this.spinner.stop('edit-product');
          return;
        }

        this.companydata = responses.product.data;
        const selected = new Set(
          (responses.product.productPermission || []).map(
            (permission: any) =>
              `${Number(permission.formMasterID)}:${Number(permission.operationID)}`,
          ),
        );
        this.modules = responses.modules.data.map((module: any) => ({
          formMasterID: Number(module.formMasterID),
          formName: module.formName,
          description: module.description || null,
          parentFormMasterID: module.parentFormMasterID
            ? Number(module.parentFormMasterID)
            : null,
          parentName: module.parentFormName || null,
          operations: (module.operations || []).map((operation: any) => ({
            operationID: Number(operation.operationID),
            operationName: operation.operationName,
            selected: selected.has(
              `${Number(module.formMasterID)}:${Number(operation.operationID)}`,
            ),
          })),
        }));
        this.initialPermissionKeys = this.selectedPermissionKeys();
        this.loading = false;
        this.spinner.stop('edit-product');
      },
      error: (error: any) => {
        this.loadError = this.errorMessage(error);
        this.loading = false;
        this.spinner.stop('edit-product');
      },
    });
  }

  toggleModule(module: ProductModule, enabled: boolean): void {
    module.operations.forEach((operation) => {
      operation.selected = enabled;
    });
  }

  moduleEnabled(module: ProductModule): boolean {
    return module.operations.some((operation) => operation.selected);
  }

  onSubmit(): void {
    if (this.isSubmitting || this.loading || !this.addcomp || !this.addcomp.valid) {
      return;
    }

    this.isSubmitting = true;
    this.spinner.start('submit-product');
    const body = {
      productMasterID: this.companydata.productMasterID,
      productName: this.companydata.productName,
      productCode: this.companydata.productCode,
      description: this.companydata.description,
      productPrice: this.companydata.productPrice,
      totalUser: this.companydata.totalUser,
      totalTracking: this.companydata.totalTracking,
      ...(this.modules.length
        ? {
            formarray: this.modules.flatMap((module) =>
              module.operations
                .filter((operation) => operation.selected)
                .map((operation) => ({
                  formMasterID: module.formMasterID,
                  operationID: operation.operationID,
                })),
            ),
          }
        : {}),
      reconcileExistingCompanies:
        this.entitlementsChanged && this.reconcileExistingCompanies,
    };

    this.api
      .callApi(this.constant.UPDATEPRODUCTDATA, body, 'POST', true, true, true)
      .subscribe({
        next: (response: any) => {
          this.isSubmitting = false;
          this.spinner.stop('submit-product');
          if (!response || response.status !== 200) {
            this.handleError(
              response && response.message
                ? response.message
                : 'The product could not be updated.',
            );
            return;
          }

          this.notifications.create(
            'Done',
            response.message,
            NotificationType.Bare,
            {
              theClass: 'outline primary',
              timeOut: 3000,
              showProgressBar: true,
            },
          );
          this.router.navigate([
            this.adminRoot + '/superadminmenus/product_master',
          ]);
        },
        error: (error: any) => {
          this.isSubmitting = false;
          this.spinner.stop('submit-product');
          this.handleError(this.errorMessage(error));
        },
      });
  }

  cancel(): void {
    this.router.navigate([this.adminRoot + '/superadminmenus/product_master']);
  }

  private selectedPermissionKeys(): string[] {
    return this.modules
      .flatMap((module) =>
        module.operations
          .filter((operation) => operation.selected)
          .map(
            (operation) =>
              `${module.formMasterID}:${operation.operationID}`,
          ),
      )
      .sort();
  }

  private errorMessage(error: any): string {
    return (
      (error && error.error && error.error.message) ||
      (error && error.message) ||
      'Unable to load or save product details. Please try again.'
    );
  }

  private handleError(message: string): void {
    this.notifications.create('Error', message, NotificationType.Error, {
      theClass: 'outline primary',
      timeOut: 4000,
      showProgressBar: false,
    });
  }
}
