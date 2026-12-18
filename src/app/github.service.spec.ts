import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';

import { GithubService } from './github.service';

describe('GithubService', () => {
  let service: GithubService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
    });
    service = TestBed.inject(GithubService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('searches GitHub for the word, sorted by stars', () => {
    service.getRepos('angular').subscribe();

    const req = httpMock.expectOne(
      (r) => r.url.startsWith('https://api.github.com/search/repositories')
    );
    expect(req.request.method).toBe('GET');
    expect(req.request.urlWithParams).toContain('q=angular');
    expect(req.request.urlWithParams).toContain('sort=stars');
    expect(req.request.urlWithParams).toContain('order=desc');
    req.flush({ items: [] });
  });

  it('emits an empty list first, then the items from the response', () => {
    const emissions: any[][] = [];
    service.getRepos('rxjs').subscribe((items) => emissions.push(items));

    expect(emissions).toEqual([[]]);

    const items = [
      { name: 'rxjs', owner: { login: 'ReactiveX', avatar_url: 'a.png' } },
    ];
    httpMock
      .expectOne((r) => r.urlWithParams.includes('q=rxjs'))
      .flush({ total_count: 1, items });

    expect(emissions.length).toBe(2);
    expect(emissions[1]).toEqual(items);
  });

  it('passes an empty result through as an empty list', () => {
    let last: any[] | undefined;
    service.getRepos('zzzz-no-match').subscribe((items) => (last = items));

    httpMock
      .expectOne((r) => r.urlWithParams.includes('q=zzzz-no-match'))
      .flush({ total_count: 0, items: [] });

    expect(last).toEqual([]);
  });
});
