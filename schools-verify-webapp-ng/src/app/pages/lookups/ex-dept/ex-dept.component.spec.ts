import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExDeptComponent } from './ex-dept.component';

describe('ExDeptComponent', () => {
  let component: ExDeptComponent;
  let fixture: ComponentFixture<ExDeptComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExDeptComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExDeptComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
