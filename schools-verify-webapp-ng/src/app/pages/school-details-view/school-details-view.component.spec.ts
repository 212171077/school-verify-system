import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SchoolDetailsViewComponent } from './school-details-view.component';

describe('SchoolDetailsViewComponent', () => {
  let component: SchoolDetailsViewComponent;
  let fixture: ComponentFixture<SchoolDetailsViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SchoolDetailsViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SchoolDetailsViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
