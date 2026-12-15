import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VolunteerApply } from './volunteer-apply';

describe('VolunteerApply', () => {
  let component: VolunteerApply;
  let fixture: ComponentFixture<VolunteerApply>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VolunteerApply],
    }).compileComponents();

    fixture = TestBed.createComponent(VolunteerApply);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
