# Oran Info — WordPress News Theme

Lightweight, RTL-friendly news theme: hero slider, search, Today / This Week / This Month filters, and a moderated news-tip form with hardened uploads.

**Author:** dxtr_dev / ebraind ([Portfolio](https://freelance.ebraind.com/portfolio/benfettouma-wail-abderrahmane/)) · **License:** GPLv2 or later (see `LICENSE`)

## Setup

1. Copy `wp-content/themes/oran-info/` into your WordPress install and activate **Oran Info**.
2. Settings → Reading → **Your latest posts**.
3. Seed placeholder news: **Tools → Seed sample news**, or `wp oran-info seed`.
4. Create a page and assign the **Contact & News Tips** template. Do NOT also put `[oran_news_tip]` in the page content (the form would render twice).

Tips are saved as **pending** under **News Tips** (editors and admins only). Attachments are downloaded through a nonce- and capability-gated admin link.

## Server notes

- Tip files are stored in `wp-content/uploads/oran-info-tips/`. On Apache/LiteSpeed the auto-created `.htaccess` denies direct access.
- On Nginx (which ignores `.htaccess`), add:

  ```nginx
  location ^~ /wp-content/uploads/oran-info-tips/ { deny all; }
  ```

- Set PHP `upload_max_filesize` and `post_max_size` to at least `10M`.

## Static demo (GitHub Pages)

`docs/` is a standalone bilingual (French by default, Arabic RTL) version of the news site: HTML, CSS and vanilla JS with no dependencies. Pages: `index.html` (news), `disparus.html` (missing persons), `recherches.html` (wanted persons), `solidarite.html` (fictional humanitarian campaigns with progress bars; takes no donations), `contact.html` (tip form).

**All content is fictional.** `docs/data/news.json`, `docs/data/cases.json` and the placeholder images are invented samples, not reporting. Names are initials or aliases, and no case refers to a real person or event. Each page shows a notice saying so. Keep that notice, and keep the `noindex` meta tags, until real editorial content and verified cases replace the samples.

- Content files: `docs/data/news.json` (each entry has `fr` and `ar` text, a `type` of `article`, `video` or `post`, and `daysAgo`) and `docs/data/cases.json` (`kind` of `missing` or `wanted`, `status` of `active` or `closed`, `caseId`, age range, and `daysAgo`). `docs/data/campaigns.json` holds the Solidarité campaigns (`raised` and `goal` in whole DA; `raised` above `goal` shows the objective as reached).

- Deploy: **Settings → Pages → Deploy from a branch → `main` / `/docs`**. Free GitHub Pages requires a public repository. Site URL: `https://ebrandingdz-commits.github.io/Oran-Info-website/`.
- Preview locally (opening the file directly will not load the data): `php -S 127.0.0.1:8000 -t docs`
- Dates: each article and case uses `daysAgo`, so the Today feed, the Week / Month digest and the case dates never go stale.

### Images: where to put your own

Each page picks images at random from one of three folders. Put files in the matching folder:

| Folder | Used for |
| --- | --- |
| `docs/assets/img/news/` | News cards, hero slides, video and post thumbnails |
| `docs/assets/img/wanted/` | Wanted-person cards (`recherches.html`) |
| `docs/assets/img/missing/` | Missing-person cards (`disparus.html`) |
| `docs/assets/img/solidarite/` | Campaign cards (`solidarite.html`) |

Explicit images: an entry in `news.json`, `cases.json` or `campaigns.json` may set `"image": "<file-name>"`. The name is looked up in the folder for that page, so `"image": "bank-robbery-foiled-annaba.jpg"` in `news.json` uses `docs/assets/img/news/bank-robbery-foiled-annaba.jpg`. Without `"image"`, the page picks a random file from the folder's manifest list. If the file is missing or fails to load, `default.svg` is shown instead. `sync-images.py` prints a warning, without failing, for any explicit name that is not in its folder.

**Photos of real people:** do not put photographs of identifiable people in `wanted/` or `missing/`, even when they are fictional. Those folders hold only stylized vector portraits and placeholders (`portrait-*.svg`, `silhouette-*.svg`, `default.svg`), never photographs. Missing-child photos must never be published on this site: report those to the competent authorities instead.

- Accepted types: `.jpg`, `.jpeg`, `.png`, `.webp`, `.svg`. Names may use letters, digits, `.`, `_` and `-` only, and must start with a letter or digit. Hidden files are ignored.
- Each folder must keep its `default.svg`. It is the fallback when a file is missing or fails to load.
- Use only images you have the right to publish. Do not use photos of real private individuals in the wanted or missing folders.
- After adding, removing or renaming files, refresh the manifest from the repository root, then commit it with the images:

  ```bash
  python scripts/sync-images.py
  ```

  This rewrites `docs/data/media-manifest.json`. The site reads only that manifest, so run the command before every push. Without it, new images will not appear.

### Tip form and `FORM_ENDPOINT`

`FORM_ENDPOINT` in `docs/assets/js/app.js` is empty by default: the form validates input, then sends and stores nothing. To receive tips:

1. Set it to the `https://` URL of a form service or your own API that accepts `multipart/form-data` with CORS. Fields: `name`, `contact`, `headline`, `summary`, `media_url`, `file`.
2. Add that origin to `connect-src` in the Content-Security-Policy `<meta>` of `docs/contact.html`.
3. Validate everything again on the receiving side: file type by content, size, text length, rate limiting and spam filtering. Browser checks and the honeypot can be bypassed.

`app.js` is public. Never put API keys or tokens in it.
