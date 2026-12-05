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
