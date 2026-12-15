import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeammemberForm } from './teammember-form';

describe('TeammemberForm', () => {
  let component: TeammemberForm;
  let fixture: ComponentFixture<TeammemberForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeammemberForm],
    }).compileComponents();

    fixture = TestBed.createComponent(TeammemberForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
