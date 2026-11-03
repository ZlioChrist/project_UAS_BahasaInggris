# Kopi Kenangan

Kopi Kenangan is an online store built with HTML, CSS, JavaScript, PHP, and MySQL/MariaDB. The storefront includes a product carousel, dynamic menu catalog, customer accounts, outlet-specific inventory, checkout, order tracking, loyalty points, notifications, and an AI barista.

## Run locally with XAMPP

1. Copy the project to `C:\xampp\htdocs\kopi_kenangan`.
2. Start Apache and MySQL from the XAMPP Control Panel.
3. For a new installation, import `database/sql/schema.sql` through phpMyAdmin. It creates the `kenangan_kopi` database, initial product catalog, an online outlet, and initial inventory. If you already have store data, do not import the schema; use the migrations in step 6 instead.
4. Open `http://localhost/kopi_kenangan/`. Do not open the PHP pages as `file://`; Apache must run the API. The site includes `index.php`, `menu.php`, `story.php`, `promo.php`, and `tracking.php`.
5. The default database settings match a local XAMPP installation (`127.0.0.1`, user `root`, no password). Configure `KK_DB_HOST`, `KK_DB_NAME`, `KK_DB_USER`, and `KK_DB_PASSWORD` in the Apache environment for other setups.
6. To upgrade an existing database, import these migrations from `database/sql` in order: `upgrade_midtrans.sql`, `upgrade_customers.sql`, `upgrade_catalog.sql`, `upgrade_admin.sql`, `upgrade_platform_features.sql`, and `upgrade_smart_bundle.sql`. Existing stock is preserved. The migrations add online outlets where needed, initial inventory for products without outlet stock, loyalty points, phone verification, notifications, and drink preferences on order items. Leave physical coordinates blank for online-only outlets.
7. Run `composer install` from the project directory to install the Web Push dependency required by the API.

## Project structure

- `assets/css/` contains storefront and admin stylesheets.
- `assets/js/` contains the storefront and admin scripts. API requests still go to the root `api.php` endpoint.
- `assets/img/` contains local image assets.
- `includes/` contains PHP configuration and shared integration helpers.
- `database/sql/` contains the initial schema and SQL migrations. These files are blocked from direct web access; import them from the local disk using phpMyAdmin.
- Root-level PHP pages and `api.php` remain in place as web entry points so existing page URLs, API calls, and payment callbacks continue to work.

## Admin access

Open `http://localhost/kopi_kenangan/admin.html`. Create an admin account by generating a password hash in Command Prompt:

```text
C:\xampp\php\php.exe -r "echo password_hash('Use-A-Strong-Password', PASSWORD_DEFAULT), PHP_EOL;"
```

Insert the email and generated hash using phpMyAdmin:

```sql
INSERT INTO admin_users (email, password_hash)
VALUES ('admin@example.com', 'PASTE_THE_GENERATED_HASH_HERE');
```

Use your own strong password. Do not store a plain-text password or its hash in project files.

## Configure the AI barista

The AI barista uses an OpenAI-compatible Chat Completions provider. It does not fall back to canned/local recommendations. The defaults use Google Gemini through Google AI Studio; `gemini-3.8-flash` currently has a limited free tier. If that model returns HTTP 503 due to demand, the API retries once with `gemini-3.5-flash-lite`. Free-tier limits and model availability can change, and Google may use free-tier content to improve its products. Do not send sensitive or private information to the assistant.

Create a Gemini API key in [Google AI Studio](https://aistudio.google.com/app/api-keys). Set the API key in the Apache environment, such as `C:\xampp\apache\conf\extra\httpd-xampp.conf`, and restart Apache:

```apache
SetEnv KK_AI_API_KEY "your-new-gemini-api-key"
```

Keep the API key on the server. Never add it to JavaScript, HTML, source control, or chat. The defaults are `https://generativelanguage.googleapis.com/v1beta/openai/chat/completions` and `gemini-3.8-flash`; override `KK_AI_API_URL` or `KK_AI_MODEL` only when needed. Other OpenAI-compatible providers can be used by setting their Chat Completions URL and model. The AI receives recent conversation turns and the selected outlet's currently available catalog; it should not be given private order history. Free-tier limits and terms apply.

## Configure Midtrans payments

1. Get the **Server Key** from your Midtrans sandbox dashboard. Do not use the Client Key as a server secret.
2. Add the configuration to Apache, not to project files:

   ```apache
   SetEnv KK_MIDTRANS_MODE sandbox
   SetEnv KK_MIDTRANS_SERVER_KEY "your-sandbox-server-key"
   SetEnv KK_MIDTRANS_FINISH_URL "http://localhost/kopi_kenangan/"
   ```

3. Restart Apache. Online checkout is enabled when the Server Key is available. The hosted Snap page shows payment channels enabled for the merchant account.
4. For automatic updates, configure the Midtrans Payment Notification URL as `https://your-public-domain/api.php?action=payment_notification`. Midtrans cannot call `localhost`; use an HTTPS endpoint accessible from the internet for local testing.

Production requires a verified merchant, public HTTPS domain, production Server Key, working notification and redirect URLs, and end-to-end testing. Do not switch to production until all configuration is ready.

## Configure OTP and push notifications

Secrets must be set in the Apache environment, never in project files:

- For OTP, configure `KK_TWILIO_ACCOUNT_SID`, `KK_TWILIO_AUTH_TOKEN`, `KK_TWILIO_VERIFY_SERVICE_SID`, and `KK_TWILIO_VERIFY_CHANNEL` (`whatsapp` or `sms`).
- For Web Push, configure `KK_WEBPUSH_PUBLIC_KEY`, `KK_WEBPUSH_PRIVATE_KEY`, and `KK_WEBPUSH_SUBJECT`. See the [Minishlink Web Push documentation](https://github.com/web-push-libs/web-push-php) for VAPID key generation.

Restart Apache after changing environment variables. OTP codes expire after 10 minutes and requests are rate-limited. Password sign-in remains available. Push notifications require customer permission and a secure context; `localhost` is supported for development.

## Features and behavior

- Product information is loaded from the database `products` table. Product availability and stock are based on the selected outlet's `outlet_inventory`.
- Customers can sign in with email and password or OTP when Twilio Verify is configured. Customer and admin sessions are separate.
- Checkout validates outlet inventory and prices on the server. Paid orders appear in the outlet's kitchen queue. Admins can manage products, outlets, inventory, and order status from the responsive admin panel.
- Order history is retained. Products and outlets associated with past orders are deactivated rather than deleted.
- Kenangan 1-Tap Smart Bundle remembers a customer's recent drink options and can offer a frequent pairing during the 2–4 PM off-peak window or after five days without a successful order. Eligibility, outlet stock, discount, and one-time redemption are validated by the server.
- Loyalty points are awarded after a verified Midtrans payment or completed cash-on-delivery order. The `KENANGAN15` promotion is limited to one use per email, requires a Rp30,000 minimum, and applies up to Rp15,000 off when eligible.
- Customer notifications are stored in the database. Web Push delivery requires VAPID configuration and customer permission.
- The AI barista is a live conversational model when configured. It gives concise English answers about coffee, drinks, the menu, and ordering, and limits product recommendations to the selected outlet's available catalog.
- Newsletter subscriptions are stored in the database.

## Production checklist

Before public launch, configure a non-root database account, HTTPS, backups, privacy and data-retention policies, spam/rate limiting, admin account management, and payment-provider testing. The API uses prepared statements, server-side validation, CSRF protection, and hashed phone numbers for order tracking.

Product catalog source: [kopikenangan.menu-kopi.id](https://kopikenangan.menu-kopi.id/). The source does not provide ratings, so ratings are not fabricated.

Official references: [Midtrans Snap](https://docs.midtrans.com/docs/snap-snap-integration-guide), [Midtrans HTTP notifications](https://docs.midtrans.com/docs/https-notification-webhooks), and [Midtrans transaction status](https://docs.midtrans.com/reference/get-transaction-status).
