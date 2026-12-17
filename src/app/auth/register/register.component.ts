import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

// MEMBER 1 - Register page
@Component({
  selector: 'app-register',
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager, // Angular 22 default is OnPush; Eager = classic auto-refresh
  templateUrl: './register.component.html',
  styleUrl: './register.component.css',
})
export class RegisterComponent {
  form = new FormGroup({
    username: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(4)],
    }),
  });

  errorMessage = '';

  constructor(
    private auth: AuthService,
    private router: Router,
  ) {}

  register(): void {
    this.errorMessage = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { username, email, password } = this.form.getRawValue();
    this.auth.register({ username: username.trim(), email: email.trim(), password }).subscribe({
      next: (user) => {
        if (!user) {
          this.errorMessage = 'This email is already registered.';
          return;
        }
        this.router.navigate(['/login'], { queryParams: { registered: 1 } });
      },
      error: () => (this.errorMessage = 'Cannot reach the server. Is JSON Server running (npm run server)?'),
    });
  }
}
