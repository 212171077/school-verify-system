import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SchoolsViewComponent } from './schools-view.component';

describe('SchoolsViewComponent', () => {
  let component: SchoolsViewComponent;
  let fixture: ComponentFixture<SchoolsViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SchoolsViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SchoolsViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
