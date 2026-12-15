import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SponsorForm } from './sponsor-form';

describe('SponsorForm', () => {
  let component: SponsorForm;
  let fixture: ComponentFixture<SponsorForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SponsorForm],
    }).compileComponents();

    fixture = TestBed.createComponent(SponsorForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
