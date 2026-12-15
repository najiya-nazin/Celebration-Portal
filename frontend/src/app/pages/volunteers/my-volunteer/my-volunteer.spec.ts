import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MyVolunteer } from './my-volunteer';

describe('MyVolunteer', () => {
  let component: MyVolunteer;
  let fixture: ComponentFixture<MyVolunteer>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MyVolunteer],
    }).compileComponents();

    fixture = TestBed.createComponent(MyVolunteer);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
