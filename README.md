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

`docs/` is a standalone Arabic RTL version of the news site (HTML, CSS, vanilla JS, no dependencies). All articles in `docs/data/news.json` are fictional sample content.

- Deploy: **Settings → Pages → Deploy from a branch → `main` / `/docs`**. Free GitHub Pages requires a public repository. Site URL: `https://ebrandingdz-commits.github.io/Oran-Info-website/`.
- Preview locally (opening the file directly will not load the data): `php -S 127.0.0.1:8000 -t docs`
- Dates: each article uses `daysAgo`, so the Today / This Week / This Month filters never go stale.

### Tip form and `FORM_ENDPOINT`

`FORM_ENDPOINT` in `docs/assets/js/app.js` is empty by default: the form validates input, then sends and stores nothing. To receive tips:

1. Set it to the `https://` URL of a form service or your own API that accepts `multipart/form-data` with CORS. Fields: `name`, `contact`, `headline`, `summary`, `media_url`, `file`.
2. Add that origin to `connect-src` in the Content-Security-Policy `<meta>` of `docs/contact.html`.
3. Validate everything again on the receiving side: file type by content, size, text length, rate limiting and spam filtering. Browser checks and the honeypot can be bypassed.

`app.js` is public. Never put API keys or tokens in it.
