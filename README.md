# GitHub Repo Search

**An Angular app that searches GitHub repositories as you type, sorted by stars, using RxJS to debounce input and cancel stale requests.**

[![CI](https://github.com/koolgokul22/github-repo-search/actions/workflows/ci.yml/badge.svg?branch=master)](https://github.com/koolgokul22/github-repo-search/actions/workflows/ci.yml)
![Angular](https://img.shields.io/badge/Angular_14-DD0031?logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-B7178C?logo=reactivex&logoColor=white)
![Angular Material](https://img.shields.io/badge/Angular_Material-3F51B5?logo=angular&logoColor=white)

<!-- Add a screenshot here once you have one, e.g. ![GitHub Repo Search](docs/screenshot.png) -->

## Features

- Live search against the GitHub Search API, results sorted by stars
- Shows each repository's owner avatar, owner and name in Material cards
- One-click clear button on the search box

## How the search works

The search box feeds an RxJS `Subject`. The stream waits 500 ms after the last keystroke, skips repeated and empty terms, and uses `switchMap` so only the latest request's results are shown.

```mermaid
flowchart LR
    K["Keystrokes"] --> S["Subject"]
    S --> D["debounceTime(500)"]
    D --> U["distinctUntilChanged"]
    U --> F["filter(non-empty)"]
    F --> SW["switchMap"]
    SW --> API["GitHubService<br/>api.github.com/search/repositories"]
    API --> V["async pipe<br/>Material cards"]
```

## Getting started

```bash
git clone https://github.com/koolgokul22/github-repo-search.git
cd github-repo-search
npm install
npx ng serve                    # http://localhost:4200
```

## Tests

```bash
npx ng test --watch=false        # Karma + Jasmine, needs Chrome
```

The specs cover the GitHub service (request URL, empty first result, items from the response) and the search box (500 ms debounce, only the last word typed is searched, empty input is ignored, one card per repository). GitHub Actions builds the app and runs them on every push and pull request.

## Project structure

```
src/app/
  app.component.*        search box, RxJS pipeline, results
  github.service.ts      GitHub Search API call
src/common-material/     shared Angular Material module
```

## Notes

The GitHub Search API allows a limited number of unauthenticated requests per minute, so very fast searching can hit its rate limit.
