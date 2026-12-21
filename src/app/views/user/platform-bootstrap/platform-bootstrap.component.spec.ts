import { HttpErrorResponse } from '@angular/common/http';
import { NgForm } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { PlatformBootstrapService } from 'src/app/services/platform-bootstrap.service';
import { PlatformBootstrapComponent } from './platform-bootstrap.component';

function createForm(
  value: Record<string, string>,
  invalid = false,
): NgForm {
  return {
    value,
    invalid,
    control: { markAllAsTouched: jasmine.createSpy('markAllAsTouched') },
    resetForm: jasmine.createSpy('resetForm'),
  } as unknown as NgForm;
}

describe('PlatformBootstrapComponent', () => {
  it('submits the setup details, clears the runtime secret, and reports success', () => {
    const bootstrap = jasmine.createSpyObj<PlatformBootstrapService>(
      'PlatformBootstrapService',
      ['complete'],
    );
    bootstrap.complete.and.returnValue(
      of({ status: 201, data: { companyMasterID: 1, userMasterID: 2 } }),
    );
    const component = new PlatformBootstrapComponent(bootstrap);
    const secret = 'runtime-only-activation-secret';
    component.activationSecret = secret;
    const form = createForm({
      companyName: 'Musterbox',
      companyAddress: 'Pune, Maharashtra, India',
      firstName: 'Test Admin',
      userNumber: '5550100100',
      email: 'setup@example.test',
      password: 'a-secure-password',
      confirmPassword: 'a-secure-password',
      activationSecret: secret,
    });

    component.onSubmit(form);

    expect(bootstrap.complete).toHaveBeenCalledWith(
      {
        companyName: 'Musterbox',
        companyAddress: 'Pune, Maharashtra, India',
        firstName: 'Test Admin',
        userNumber: '5550100100',
        email: 'setup@example.test',
        password: 'a-secure-password',
        confirmPassword: 'a-secure-password',
      },
      secret,
    );
    expect(component.activationSecret).toBe('');
    expect(component.completed).toBeTrue();
    expect(component.successMessage).toContain('setup is complete');
    expect(form.resetForm).toHaveBeenCalled();
  });

  it('does not send invalid or mismatched form values', () => {
    const bootstrap = jasmine.createSpyObj<PlatformBootstrapService>(
      'PlatformBootstrapService',
      ['complete'],
    );
    const component = new PlatformBootstrapComponent(bootstrap);
    const invalidForm = createForm({}, true);

    component.onSubmit(invalidForm);

    expect(invalidForm.control.markAllAsTouched).toHaveBeenCalled();
    expect(bootstrap.complete).not.toHaveBeenCalled();

    const mismatchForm = createForm({
      companyName: 'Musterbox',
      companyAddress: 'Pune',
      firstName: 'Test Admin',
      userNumber: '5550100100',
      password: 'first',
      confirmPassword: 'second',
    });
    component.onSubmit(mismatchForm);

    expect(component.passwordConfirmationMismatch).toBeTrue();
    expect(bootstrap.complete).not.toHaveBeenCalled();
  });

  it('shows safe conflict and uncertain-result messages without exposing response text', () => {
    const bootstrap = jasmine.createSpyObj<PlatformBootstrapService>(
      'PlatformBootstrapService',
      ['complete'],
    );
    const component = new PlatformBootstrapComponent(bootstrap);
    const form = createForm({
      companyName: 'Musterbox',
      companyAddress: 'Pune',
      firstName: 'Test Admin',
      userNumber: '5550100100',
      password: 'a-secure-password',
      confirmPassword: 'a-secure-password',
    });
    component.activationSecret = 'runtime-only-activation-secret';
    bootstrap.complete.and.returnValue(
      throwError(() => new HttpErrorResponse({
        status: 409,
        error: { message: 'sensitive backend details' },
      })),
    );

    component.onSubmit(form);

    expect(component.errorMessage).toContain('may already be finished');
    expect(component.errorMessage).not.toContain('sensitive backend details');
    expect(component.activationSecret).toBe('');

    bootstrap.complete.and.returnValue(
      throwError(() => new HttpErrorResponse({ status: 503 })),
    );
    component.activationSecret = 'second-runtime-secret';
    component.onSubmit(form);

    expect(component.errorMessage).toContain('verify setup before trying again');
    expect(component.errorMessage).not.toContain('second-runtime-secret');
  });
});
