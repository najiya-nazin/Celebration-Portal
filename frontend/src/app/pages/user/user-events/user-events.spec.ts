import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserEvents } from './user-events';

describe('UserEvents', () => {
  let component: UserEvents;
  let fixture: ComponentFixture<UserEvents>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserEvents],
    }).compileComponents();

    fixture = TestBed.createComponent(UserEvents);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
