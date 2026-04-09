import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypeDoeComponent } from './type-doe.component';

describe('TypeDoeComponent', () => {
  let component: TypeDoeComponent;
  let fixture: ComponentFixture<TypeDoeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypeDoeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypeDoeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
