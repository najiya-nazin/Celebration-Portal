import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SponsorView } from './sponsor-view';

describe('SponsorView', () => {
  let component: SponsorView;
  let fixture: ComponentFixture<SponsorView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SponsorView],
    }).compileComponents();

    fixture = TestBed.createComponent(SponsorView);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
