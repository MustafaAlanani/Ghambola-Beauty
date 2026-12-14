# Ghambola Beauty
Independent e-commerce project for Ghambola Beauty in Egypt. The storefront displays 11 products and 14 size/price options from the artwork supplied by the brand. Original posters are available in product details; WebP copies preserve the supplied artwork for web performance. The official logo and 11 customer-service phone numbers have been supplied and are displayed. Confirmation-team and social links, inventory, shipping fees and payment/ordering activation remain unconfirmed. It does not send or store checkout personal data in demo mode.

## Storefront
Open web/index.html from a local static server. It supports catalog search, categories, sorting, original product media/usage, distinct size and price variants in the cart, Egypt's 27 governorates and a configurable checkout. Vercel can deploy the static files in web/ directly. Real API integration is controlled by web/store.js (apiBase). A linked Git project provides automatic deployments on pushes.

## API (staging foundation — not production-ready)
backend/ contains a Node HTTP API and PostgreSQL schema. The API calculates all order totals on the server, locks inventory during order placement, inserts orders and their items together, supports duplicate request IDs, and starts with order acceptance disabled. The admin API includes role-based login, products, shipping/payment/contact settings, orders and status changes. The staging administration UI is available at web/admin.html after configuring apiBase.

### Deployment
- Configure a separate PostgreSQL database and server, never reuse EDUVERSE resources.
- Set DATABASE_URL, STORE_ORIGINS (comma-separated HTTPS storefront origins), ADMIN_USERNAME and a strong unique ADMIN_PASSWORD through Render's private environment settings. Do not commit credentials. The initial account is created only if valid and does not replace an existing password.
- In backend/ run npm install then npm start. Set health check to /health.
- Verify real backend and database end-to-end with test fixtures before changing web/store.js.
- Keep acceptingOrders false until the verified stock SKU catalog, shipping rates, approved payment method, privacy/retention requirements and staff access are confirmed.
- Currently only cash-on-delivery can be configured; no online payment gateway is active. Do not collect card details. Add provider integration after approval.
- Production launch requires polished and fully tested admin UI, persistent rate limiting/WAF, proper monitoring, backup/restore and access review, load testing, customer data retention policy, secure media storage and security review. A free-tier demo is not a launch capacity assessment.
