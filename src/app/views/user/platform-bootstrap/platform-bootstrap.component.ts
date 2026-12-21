import { HttpErrorResponse } from '@angular/common/http';
import { Component } from '@angular/core';
import { NgForm } from '@angular/forms';
import { PlatformBootstrapRequest, PlatformBootstrapService } from 'src/app/services/platform-bootstrap.service';

@Component({
  selector: 'app-platform-bootstrap',
  templateUrl: './platform-bootstrap.component.html',
  styleUrls: ['./platform-bootstrap.component.scss'],
  standalone: false,
})
export class PlatformBootstrapComponent {
  activationSecret = '';
  submitting = false;
  completed = false;
  passwordConfirmationMismatch = false;
  successMessage = '';
  errorMessage = '';

  constructor(private platformBootstrap: PlatformBootstrapService) {}

  onSubmit(form: NgForm): void {
    if (this.submitting || this.completed) {
      return;
    }

    if (form.invalid) {
      form.control.markAllAsTouched();
      return;
    }

    const values = form.value;
    if (values.password !== values.confirmPassword) {
      this.passwordConfirmationMismatch = true;
      return;
    }
    this.passwordConfirmationMismatch = false;

    const activationSecret = this.activationSecret;
    const request: PlatformBootstrapRequest = {
      companyName: values.companyName,
      companyAddress: values.companyAddress,
      firstName: values.firstName,
      userNumber: values.userNumber,
      email: values.email || undefined,
      password: values.password,
      confirmPassword: values.confirmPassword,
    };

    this.activationSecret = '';
    this.errorMessage = '';
    this.successMessage = '';
    this.submitting = true;

    this.platformBootstrap.complete(request, activationSecret).subscribe({
      next: () => {
        this.submitting = false;
        this.completed = true;
        this.successMessage =
          'Platform setup is complete. You can now sign in with the new account.';
        form.resetForm();
      },
      error: (error: unknown) => {
        this.submitting = false;
        this.errorMessage = this.getSafeErrorMessage(error);
      },
    });
  }

  private getSafeErrorMessage(error: unknown): string {
    if (!(error instanceof HttpErrorResponse)) {
      return 'Platform setup could not be completed. Contact the system operator.';
    }

    switch (error.status) {
      case 400:
        return 'Some setup details are invalid. Check the required fields and password confirmation.';
      case 403:
        return 'The activation secret was not accepted. Verify it with the system operator.';
      case 409:
        return 'Setup cannot be completed; it may already be finished. Contact the system operator if you believe it is still needed.';
      case 503:
        return 'The setup result could not be confirmed. Contact the system operator to verify setup before trying again.';
      default:
        return 'Platform setup could not be completed. Contact the system operator.';
    }
  }
}
