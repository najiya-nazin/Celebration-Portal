import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeammemberDetails } from './teammember-details';

describe('TeammemberDetails', () => {
  let component: TeammemberDetails;
  let fixture: ComponentFixture<TeammemberDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeammemberDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(TeammemberDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
