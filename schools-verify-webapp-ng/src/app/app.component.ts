import {Component, Inject, OnInit} from '@angular/core';
import {DOCUMENT, ViewportScroller} from '@angular/common';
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

    constructor(private primengConfig: PrimeNG, private viewportScroller: ViewportScroller,
                @Inject(DOCUMENT) private document: Document) { }

    ngOnInit() {
        this.primengConfig.ripple.set(true);
        // Angular router fragment scrolling uses its own offset rather
        // than CSS scroll-margin. Measure only the public sticky header so
        // direct links, repeated links and navigation from Top Achievers
        // leave the destination visible; authenticated routes are unaffected.
        this.viewportScroller.setOffset(() => {
            const header = this.document.querySelector('app-public-header .public-header');
            return [0, header ? Math.ceil(header.getBoundingClientRect().height) + 16 : 0];
        });
    }


}
