import { TestBed } from '@angular/core/testing';
import { ContentService } from './content.service';

describe('ContentService', () => {
  it('returns a project list for each supported language', () => {
    const service = TestBed.inject(ContentService);

    expect(Array.isArray(service.getProjects('en'))).toBe(true);
    expect(Array.isArray(service.getProjects('fr'))).toBe(true);
  });
});
