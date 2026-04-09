import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SchoolApprovalComponent } from './school-approval.component';

describe('SchoolApprovalComponent', () => {
  let component: SchoolApprovalComponent;
  let fixture: ComponentFixture<SchoolApprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SchoolApprovalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SchoolApprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
