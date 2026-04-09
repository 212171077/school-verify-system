import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TownshipVillageComponent } from './township-village.component';

describe('TownshipVillageComponent', () => {
  let component: TownshipVillageComponent;
  let fixture: ComponentFixture<TownshipVillageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TownshipVillageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TownshipVillageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
