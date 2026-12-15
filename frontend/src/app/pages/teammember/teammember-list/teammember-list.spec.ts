import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeammemberList } from './teammember-list';

describe('TeammemberList', () => {
  let component: TeammemberList;
  let fixture: ComponentFixture<TeammemberList>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TeammemberList],
    }).compileComponents();

    fixture = TestBed.createComponent(TeammemberList);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
