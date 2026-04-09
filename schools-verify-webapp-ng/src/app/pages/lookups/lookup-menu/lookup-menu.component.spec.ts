import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LookupMenuComponent } from './lookup-menu.component';

describe('LookupMenuComponent', () => {
  let component: LookupMenuComponent;
  let fixture: ComponentFixture<LookupMenuComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LookupMenuComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LookupMenuComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
