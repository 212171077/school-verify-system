import {Component, OnInit} from '@angular/core';
import {PrimeNG} from 'primeng/config';
@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    standalone: false
})
export class AppComponent implements OnInit{

    layoutMode = "static";

    lightMenu = true;

    topbarColor = 'layout-topbar-blue';

    inlineUser = false;

    isRTL = false;

    inputStyle = 'outlined';

    ripple = true;

    constructor(private primengConfig: PrimeNG) { }

    ngOnInit() {
        this.primengConfig.ripple.set(true);
    }


}
