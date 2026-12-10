
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

import { UserCreate } from '../../Shared/Interfaces/User/user-create';
import { UserService } from '../../Core/Services/User/user';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule
  ],
  templateUrl: './welcome.html'
})
export class Welcome implements OnInit {

  private readonly router = inject(Router);

  private readonly userService = inject(UserService);

  user: UserCreate = {
    fullName: '',
    phoneNumber: '',
    job: ''
  };

  loading = false;

  errorMessage = '';

  // =========================================================
  // LIFECYCLE
  // =========================================================

  ngOnInit(): void {

    if (this.isUserRegistered()) {

      this.router.navigate(['/home'], {
        replaceUrl: true
      });

    }

  }

  // =========================================================
  // SUBMIT
  // =========================================================

  submit(): void {

    this.errorMessage = '';

    // Prevent duplicate registration
    if (this.isUserRegistered()) {

      this.router.navigate(['/home'], {
        replaceUrl: true
      });

      return;
    }

    // Validate full name
    if (!this.user.fullName.trim()) {

      this.errorMessage =
        'من فضلك أدخل الاسم بالكامل';

      return;
    }

    // Validate phone
    if (!this.user.phoneNumber.trim()) {

      this.errorMessage =
        'من فضلك أدخل رقم الهاتف';

      return;
    }

    // Validate phone format
    const phoneRegex = /^01[0125][0-9]{8}$/;

    if (!phoneRegex.test(this.user.phoneNumber.trim())) {

      this.errorMessage =
        'من فضلك أدخل رقم هاتف مصري صحيح';

      return;
    }

    // Validate job
    if (!this.user.job.trim()) {

      this.errorMessage =
        'من فضلك أدخل الوظيفة';

      return;
    }

    this.loading = true;

    // Login through API
    this.userService.login({

      fullName: this.user.fullName.trim(),

      phoneNumber: this.user.phoneNumber.trim(),

      job: this.user.job.trim()

    }).subscribe({

      next: (response) => {

        // Save returned user data locally
        localStorage.setItem(
          'alzainhom_user',
          JSON.stringify(response)
        );

        // Registration status
        localStorage.setItem(
          'alzainhom_user_registered',
          'true'
        );

        this.loading = false;

        // Navigate to home
        this.router.navigate(['/home'], {
          replaceUrl: true
        });

      },

      error: (error) => {

        console.error(
          'USER LOGIN ERROR:',
          error
        );

        this.errorMessage =
          error?.error?.message ??
          'حصل خطأ أثناء تسجيل الدخول، حاول مرة أخرى';

        this.loading = false;

      }

    });

  }

  // =========================================================
  // CHECK REGISTRATION
  // =========================================================

  private isUserRegistered(): boolean {

    if (typeof localStorage === 'undefined') {

      return false;
    }

    return localStorage.getItem(
      'alzainhom_user_registered'
    ) === 'true';

  }

}