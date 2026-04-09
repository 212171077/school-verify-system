import { Component, OnInit } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { MenubarModule } from 'primeng/menubar';

@Component({
  selector: 'app-lookup-menu',
  standalone: true,
  imports: [MenubarModule],
  templateUrl: './lookup-menu.component.html',
  styleUrl: './lookup-menu.component.scss'
})
export class LookupMenuComponent implements OnInit {

  tieredItems: MenuItem[];

  ngOnInit() {

    const menuOptions = sessionStorage.getItem('lookupMenus');
    this.tieredItems = menuOptions ? JSON.parse(menuOptions) : [];

  }

}
