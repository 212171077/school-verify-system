import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddrInitComponent } from './addr-init.component';

describe('AddrInitComponent', () => {
  let component: AddrInitComponent;
  let fixture: ComponentFixture<AddrInitComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddrInitComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddrInitComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
