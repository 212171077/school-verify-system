import { LATEST_TOAST_PROVIDER } from 'src/app/services/latest-toast.service';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { SchoolsVerifyService } from '../services/schools-verify.service';
import { MessageService } from 'primeng/api';
import { finalize } from 'rxjs';

@Component({
    standalone: false,
  selector: 'app-login',
  templateUrl: './app.login.component.html',
  styleUrls: ['./app.login.component.scss'],
  providers: [LATEST_TOAST_PROVIDER]
})
export class AppLoginComponent {
  displayForm: string = 'login';
  username: string;
  password: string;
  idNumber: string;
  email: string;
  newPassword: string;
  confirmPassword: string;
  userId: string;
  showPassword = false;
  showConfirmPassword = false;
  submitting = false;

  constructor(private authService: SchoolsVerifyService, private router: Router, private messageService: MessageService) { }

  authenticateUser() {
    if (this.submitting) return;
    this.submitting = true;
    const credentials = {
      username: this.username,
      password: this.password
    };

    this.authService.authenticateUser(credentials).pipe(
      finalize(() => this.submitting = false)
    ).subscribe(
      (response: any) => {
        sessionStorage.setItem('user', JSON.stringify(response));
        sessionStorage.setItem('authToken', response.token);
        sessionStorage.setItem('userId', response.id);
        sessionStorage.setItem('userMenus', JSON.stringify(response.menuOptions.userMenus));
         sessionStorage.setItem('lookupMenus', JSON.stringify(response.menuOptions.lookupMenus));
        this.userId = response.id;
        if (response.changePassword) {
          this.showInfoViaToast("Login successfully, however you are required to change your password.");
          this.switchForm('changePassword');
        } else {
          this.showSuccessViaToast("You have successfully logged in.");
          this.router.navigate(['/dashboard']); // Navigate to the home page or another page
        }

      },
      error => {
        console.error('Authentication failed:', error);
        // Handle authentication failure (e.g., show an error message)
        this.showErrorViaToast("Sorry, we could not log you in. Please check your username and password and try again.");
      }
    );
  }

  changePassword() {
    if (this.submitting) return;
    this.submitting = true;
    const credentials = {
      userId: this.userId,
      newPassword: this.newPassword,
      confirmPassword: this.confirmPassword,
    };
   
    this.authService.changePassword(credentials).pipe(
      finalize(() => this.submitting = false)
    ).subscribe(
      (response: any) => {
        // Preserve the authenticated identity/menu information; this endpoint returns only a message.
        const user = sessionStorage.getItem('user');
        if (user) sessionStorage.setItem('user', JSON.stringify({ ...JSON.parse(user), changePassword: false }));
        this.showSuccessViaToast("You have successfully logged in.");
        this.router.navigate(['/']);
      },
      error => {
        console.error('Changed pass failed:', error);
        // Handle authentication failure (e.g., show an error message)
        this.showErrorViaToast("Sorry, we could not change your password. Please check your new password and try again.");
      }
    );
  }

  forgotPassword() {
    if (this.submitting) return;
    this.submitting = true;
    const credentials = {
      idNumber: this.idNumber,
      email: this.email
    };

    this.authService.forgotPassword(credentials).pipe(
      finalize(() => this.submitting = false)
    ).subscribe(
      response => {
        this.switchForm('login');
        this.showSuccessViaToast("Your password has been reset. Please check your email for the new login details.");
      },
      error => {
        console.error('We are unable to reset your password:', error);
        this.showErrorViaToast("Sorry, we could not reset your password. Please check your ID number and email and try again.");
      }
    );
  }

  switchForm(form: string) {
    this.displayForm = form;
    this.showPassword = false;
    this.showConfirmPassword = false;
    this.password = '';
    this.newPassword = '';
    this.confirmPassword = '';
  }



  showErrorViaToast(msg: any) {
    this.messageService.add({ key: 'tst', severity: 'error', summary: 'Error Message', detail: msg });
  }

  showSuccessViaToast(msg: any) {
    this.messageService.add({ key: 'tst', severity: 'success', summary: 'Success Message', detail: msg });
  }


  showInfoViaToast(msg: any) {
    this.messageService.add({ key: 'tst', severity: 'info', summary: 'Info Message', detail: msg });
  }
}
