import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GalleryCategory } from './gallery-category';

describe('GalleryCategory', () => {
  let component: GalleryCategory;
  let fixture: ComponentFixture<GalleryCategory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GalleryCategory],
    }).compileComponents();

    fixture = TestBed.createComponent(GalleryCategory);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
