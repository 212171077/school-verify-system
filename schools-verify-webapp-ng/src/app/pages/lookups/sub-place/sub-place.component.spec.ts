import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SubPlaceComponent } from './sub-place.component';

describe('SubPlaceComponent', () => {
  let component: SubPlaceComponent;
  let fixture: ComponentFixture<SubPlaceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubPlaceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SubPlaceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
