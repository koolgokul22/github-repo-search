import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { CommonMaterialModule } from 'src/common-material/common-material.module';
import { AppComponent } from './app.component';
import { GithubService } from './github.service';

describe('AppComponent', () => {
  let fixture: ComponentFixture<AppComponent>;
  let app: AppComponent;
  let github: jasmine.SpyObj<GithubService>;

  beforeEach(async () => {
    github = jasmine.createSpyObj<GithubService>('GithubService', ['getRepos']);
    github.getRepos.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      imports: [
        RouterTestingModule,
        HttpClientTestingModule,
        NoopAnimationsModule,
        FormsModule,
        CommonMaterialModule,
      ],
      declarations: [AppComponent],
      providers: [{ provide: GithubService, useValue: github }],
    }).compileComponents();

    fixture = TestBed.createComponent(AppComponent);
    app = fixture.componentInstance;
  });

  it('should create the app', () => {
    expect(app).toBeTruthy();
  });

  it('shows the title in the toolbar', () => {
    fixture.detectChanges();
    const h1 = (fixture.nativeElement as HTMLElement).querySelector('h1');
    expect(h1?.textContent).toContain('GitHub Repo Search');
  });

  it('clears the search term when the clear button is used', () => {
    app.searchTerm = 'angular';
    app.handleClearButtonClick();
    expect(app.searchTerm).toBe('');
  });

  it('waits 500 ms after typing before searching', fakeAsync(() => {
    const sub = app.results.subscribe();

    app.newSearch('angular');
    tick(499);
    expect(github.getRepos).not.toHaveBeenCalled();

    tick(1);
    expect(github.getRepos).toHaveBeenCalledOnceWith('angular');
    sub.unsubscribe();
  }));

  it('only searches for the last word typed within the wait', fakeAsync(() => {
    const sub = app.results.subscribe();

    app.newSearch('ang');
    tick(200);
    app.newSearch('angular');
    tick(500);

    expect(github.getRepos).toHaveBeenCalledOnceWith('angular');
    sub.unsubscribe();
  }));

  it('does not search for an empty term', fakeAsync(() => {
    const sub = app.results.subscribe();

    app.newSearch('');
    tick(500);

    expect(github.getRepos).not.toHaveBeenCalled();
    sub.unsubscribe();
  }));

  it('shows a card for each repository found', fakeAsync(() => {
    github.getRepos.and.returnValue(
      of([
        { name: 'angular', owner: { login: 'angular', avatar_url: '' } },
        { name: 'components', owner: { login: 'angular', avatar_url: '' } },
      ])
    );
    fixture.detectChanges();

    app.newSearch('angular');
    tick(500);
    fixture.detectChanges();

    const cards = (fixture.nativeElement as HTMLElement).querySelectorAll(
      'mat-card'
    );
    expect(cards.length).toBe(2);
  }));
});
