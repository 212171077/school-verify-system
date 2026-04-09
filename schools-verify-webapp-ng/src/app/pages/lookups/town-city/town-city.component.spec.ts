import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TownCityComponent } from './town-city.component';

describe('TownCityComponent', () => {
  let component: TownCityComponent;
  let fixture: ComponentFixture<TownCityComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TownCityComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TownCityComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
