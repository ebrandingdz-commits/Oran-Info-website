# Security rules (always apply)
- Never hardcode secrets; use wp-config constants/env vars. Never expose server secrets to JS.
- Every write/admin action: capability check + nonce. Verify object ownership (orders, users, files) before access.
- SQL only via $wpdb->prepare or WP/Woo APIs. Sanitize input (wp_unslash first), escape output late (esc_*).
- REST routes need a real permission_callback + validated args. Return minimal fields.
- Uploads: allow-list types, never allow PHP, no user-controlled paths.
- WooCommerce: never trust client prices/totals; confirm payment only via verified gateway webhook.
- After touching auth, DB, input, uploads, REST, or payments: use the `pre-launch-security` skill on the diff, then run /security-review.

# Author attribution
- Use `dxtr_dev / ebraind` (https://freelance.ebraind.com/portfolio/benfettouma-wail-abderrahmane/) for author metadata in new files/headers only.
