import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OwnerBuildingComponent } from './owner-building.component';

describe('OwnerBuildingComponent', () => {
  let component: OwnerBuildingComponent;
  let fixture: ComponentFixture<OwnerBuildingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OwnerBuildingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OwnerBuildingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
