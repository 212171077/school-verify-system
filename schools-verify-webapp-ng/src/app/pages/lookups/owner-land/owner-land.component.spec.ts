import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OwnerLandComponent } from './owner-land.component';

describe('OwnerLandComponent', () => {
  let component: OwnerLandComponent;
  let fixture: ComponentFixture<OwnerLandComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OwnerLandComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OwnerLandComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
