import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LocalMunNameComponent } from './local-mun-name.component';

describe('LocalMunNameComponent', () => {
  let component: LocalMunNameComponent;
  let fixture: ComponentFixture<LocalMunNameComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LocalMunNameComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LocalMunNameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
