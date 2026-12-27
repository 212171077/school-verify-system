import { Component, OnInit } from '@angular/core';
import { AppComponent } from './app.component';
import { AppMainComponent } from './app.main.component';
import { SchoolsVerifyService } from './services/schools-verify.service';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
    standalone: false,
  selector: 'app-topbar',
  templateUrl: './app.topbar.component.html'
})
export class AppTopBarComponent implements OnInit {

  tasks: any;
  animateShake = false;
  totalTasks = 0;
  user: any;
  loading = true;
  private userUpdateSub: Subscription;

  constructor(public app: AppComponent, public appMain: AppMainComponent, private schoolsVerifyService: SchoolsVerifyService, private router: Router,) { }

  ngOnInit(): void {

    this.loadUser();

    this.userUpdateSub = this.schoolsVerifyService.userUpdated$.subscribe(() => {
      this.loadUser();
    });

    this.schoolsVerifyService
      .startPollingTasks()
      .subscribe(
        (response) => {
          this.tasks = response;
          if (this.tasks != null && this.tasks.length > 0) {
            this.totalTasks = this.tasks.length;
            this.animateShake = true;
            setTimeout(() => {
              this.animateShake = false;
            }, 1000);
          } else {
            this.totalTasks = 0;
          }
        },
        (error) => {
          console.error("Polling Error:", error);
        }
      );


  }

  loadUser() {
    this.schoolsVerifyService
      .userGenericGet("/find_user_details_by_id/" + this.schoolsVerifyService.getUserId())
      .subscribe(
        (response) => {
          this.user = response;
          this.loading = false;
        },
        (error) => {
          this.loading = false;
          console.error("Fetch user details error:", error);
          if (error.status === 402) {
            this.router.navigate(["/access"]);
          } else {
            this.router.navigate(["/error"]);
          }
        }
      );
  }

  logOut() {
    this.schoolsVerifyService.logOut();
    this.router.navigate(["/"]);
  }

   ngOnDestroy(): void {
    if (this.userUpdateSub) {
      this.userUpdateSub.unsubscribe();
    }
  }
}
