import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserGames } from './user-games';

describe('UserGames', () => {
  let component: UserGames;
  let fixture: ComponentFixture<UserGames>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [UserGames],
    }).compileComponents();

    fixture = TestBed.createComponent(UserGames);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
