import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PhasePedComponent } from './phase-ped.component';

describe('PhasePedComponent', () => {
  let component: PhasePedComponent;
  let fixture: ComponentFixture<PhasePedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PhasePedComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PhasePedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
