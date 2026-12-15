import { TestBed } from '@angular/core/testing';
import { AnnouncementServiceTs } from './announcement.service';



describe('AnnouncementServiceTs', () => {
  let service: AnnouncementServiceTs;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AnnouncementServiceTs);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
