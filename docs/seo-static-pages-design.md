# Static pages for search engines (2.36.10)

**Problem.** The site is a hash-routed SPA. Crawlers drop `#…`, so only `/` is indexable, the SPA's per-route canonicals (`…/#ch05`) all collapse to `/`, and `robots.txt` / `sitemap.xml` return 404.

**Options considered.**
1. History-API routing plus a `404.html` redirect trick: needs a rewrite of the router and still serves an error status. Rejected.
2. Prerendering the SPA with a headless browser: adds a heavy dev dependency and a slow, flaky build. Rejected.
3. **Chosen: build-time static pages.** `scripts/static-pages.mjs` (Node built-ins only) renders HTML from the data the SPA already uses: `loadAllChapters()` (`contentHtml` / `contentHtmlEn`), `CHAPTER_CATALOG` part info, `PART_LEADS` (read from `app.js` so there is one copy), and `renderGlossaryPage()`. `scripts/build-site.mjs` writes the pages into `_site`. Nothing is committed and no data file changes, so the hash locks in `verify-navigation-contract.mjs` stay the same.

**URL scheme** (under `https://samhuang68.github.io/semiconductor-knowledge-hub/`): `zh/<id>/` and `en/<id>/` for the 28 chapters and appendices (`ch00`–`ch24`, `app-glossary`, `app-jargon`, `app-reading`), `zh|en/part-0/` … `part-6/` and `part-app/` (8 parts; the SPA has an appendix part too), `zh|en/glossary/`, and `zh/` and `en/` contents pages. That is 76 pages, plus `sitemap.xml` and `robots.txt`.

**Canonical/hreflang.** Each page has a self-referencing absolute canonical with no `#`, and three alternates: `zh-Hant`, `en`, and `x-default` (the zh page). The same alternates appear in the sitemap through `xhtml:link`. The SPA's `syncRouteMeta` now sets the canonical and `og:url` for chapter, part and glossary routes to the matching static page in the current UI language. Scenario routes keep the hash URL because there is no static page for them. `index.html` gets no hreflang: both languages share `/`.

**Page content.** Each page has `<html lang>`, a unique `<title>`, a meta description (the first paragraph of at least 30 characters after the first H2, cut to 150 characters), Open Graph tags, and JSON-LD (`LearningResource` or `WebPage`, plus `BreadcrumbList`). The body has one real H1 (the content's own H1 is removed), a breadcrumb, the article HTML, and previous/next links. The footer carries the CC BY-NC-SA attribution. Pages load `design-tokens.css`, `styles.css` and `design-system.css` and no JS.

**Link rewriting.**
- Image paths get a `../../` prefix.
- `#chNN` and `#app-*` links go to the static sibling page.
- Other routes, such as `#explore`, go into the SPA at `../../#…`.
- Section anchors stay as they are, but `aria-hidden` is replaced by the same label that `labelHeadingAnchorLinks` adds in the browser.
- HTML comments, which hold upstream source paths, are removed.

**Into the SPA.** Each page has a prominent "Open the interactive version" link to `../../#<route>`, and the site title links to `/`. The SPA keeps its stored or first-visit language choice; the URL carries no language. A language switch link points to the other static page.

**Risks.**
- *Duplicate content:* there is one indexable URL per language and page. The SPA only differs by hash, and its canonical now points to the static page.
- *Cloaking:* every visitor gets the same HTML, with no user-agent sniffing, and the text is the same as in the SPA.
- *Build time:* about one second, with no new dependencies.
- *robots.txt:* crawlers only read `samhuang68.github.io/robots.txt` at the host root. The file this build writes in the project path is harmless but is not honoured. Submit the sitemap in Search Console, or add a `Sitemap:` line to the user-site repository.
- *Not static:* JS-only features (quizzes, calculators, engineering objects) are not in the static pages; the interactive link covers them. Since 3.12.0 the chapter pages include the same figures, published data charts and cards as the SPA, built with the same string functions; sections and tables stay expanded. Since 3.13.0 the chapter 23 sequence diagram is drawn from its source text by `chapter-figures.js` on both, so no page loads Mermaid.

**Tests.**
- `scripts/test-static-pages.mjs` runs in `npm run verify`. It generates into a temp directory and asserts:
  - the exact page list;
  - one H1 per page and unique titles;
  - description length;
  - absolute canonical without `#`;
  - the hreflang triple and JSON-LD;
  - the interactive link;
  - no banned vendor names, no `aria-hidden` anchors, no comments;
  - every relative link, image and anchor resolves;
  - the sitemap is well formed and complete, and `robots.txt` names the sitemap.
- `build-site.mjs` checks references in the real `_site` again, with directory links resolving to `index.html`.
