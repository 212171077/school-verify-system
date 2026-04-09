import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DeptMunNameComponent } from './dept-mun-name.component';

describe('DeptMunNameComponent', () => {
  let component: DeptMunNameComponent;
  let fixture: ComponentFixture<DeptMunNameComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DeptMunNameComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DeptMunNameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
