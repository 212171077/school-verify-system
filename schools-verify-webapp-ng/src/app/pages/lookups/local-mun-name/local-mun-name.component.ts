import { Component } from '@angular/core';
import { LookupComponent } from '../lookup/lookup.component';

@Component({
  selector: 'app-local-mun-name',
  standalone: true,
  imports: [LookupComponent],
  templateUrl: './local-mun-name.component.html',
  styleUrl: './local-mun-name.component.scss'
})
export class LocalMunNameComponent {

}
