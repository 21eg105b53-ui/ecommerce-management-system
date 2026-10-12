import { Component } from '@angular/core';
import { ReactiveFormsModule, FormGroup, Validators, FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {

  loginForm = new FormGroup({
    email: new FormControl('', Validators.required),
    password: new FormControl('', Validators.required)
  });

  loginMessage = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  login(): void {
    if (this.loginForm.invalid) {
      this.loginMessage = 'Please enter email and password.';
      return;
    }

    const loginData = {
      email: this.loginForm.value.email!,
      password: this.loginForm.value.password!
    };

    this.authService.login(loginData).subscribe({
      next: () => {
        this.loginMessage = 'Login successful!';
        this.router.navigate(['/products']);
      },
      error: (error) => {
        console.error('Login error:', error);
        this.loginMessage = 'Invalid email or password.';
      }
    });
  }
}