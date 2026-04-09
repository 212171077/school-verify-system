import { Component } from '@angular/core';
import { LookupComponent } from '../lookup/lookup.component';

@Component({
  selector: 'app-addr-init',
  standalone: true,
  imports: [LookupComponent],
  templateUrl: './addr-init.component.html',
  styleUrl: './addr-init.component.scss'
})
export class AddrInitComponent {

}
