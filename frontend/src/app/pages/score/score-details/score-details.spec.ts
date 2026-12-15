import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ScoreDetails } from './score-details';

describe('ScoreDetails', () => {
  let component: ScoreDetails;
  let fixture: ComponentFixture<ScoreDetails>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ScoreDetails],
    }).compileComponents();

    fixture = TestBed.createComponent(ScoreDetails);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
