import { TestBed } from '@angular/core/testing';
import { AudioAssistantService } from './audio-assistant-service';

describe('AudioAssistantService', () => {
  let service: AudioAssistantService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AudioAssistantService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
