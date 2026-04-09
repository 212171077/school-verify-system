import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReportedSchoolsViewComponent } from './reported-schools-view.component';

describe('ReportedSchoolsViewComponent', () => {
  let component: ReportedSchoolsViewComponent;
  let fixture: ComponentFixture<ReportedSchoolsViewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReportedSchoolsViewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReportedSchoolsViewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
