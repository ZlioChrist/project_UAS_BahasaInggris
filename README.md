# Kopi Kenangan

Kopi Kenangan is an online store built with HTML, CSS, JavaScript, PHP, and MySQL/MariaDB. The storefront includes a product carousel, dynamic menu catalog, customer accounts, outlet-specific inventory, checkout, order tracking, loyalty points, notifications, and an AI barista.

## Run locally with XAMPP

1. Copy the project to `C:\xampp\htdocs\kopi_kenangan`.
2. Start Apache and MySQL from the XAMPP Control Panel.
3. For a new installation, import `database/sql/schema.sql` through phpMyAdmin. It creates the `kenangan_kopi` database, initial product catalog, an online outlet, and initial inventory. If you already have store data, do not import the schema; use the migrations in step 6 instead.
4. Open `http://localhost/kopi_kenangan/`. Do not open the PHP pages as `file://`; Apache must run the API. The site includes `index.php`, `menu.php`, `story.php`, `promo.php`, and `tracking.php`.
5. The default database settings match a local XAMPP installation (`127.0.0.1`, user `root`, no password). Configure `KK_DB_HOST`, `KK_DB_NAME`, `KK_DB_USER`, and `KK_DB_PASSWORD` in the Apache environment for other setups.
6. To upgrade an existing database, import these migrations from `database/sql` in order: `upgrade_midtrans.sql`, `upgrade_customers.sql`, `upgrade_catalog.sql`, `upgrade_admin.sql`, `upgrade_platform_features.sql`, `upgrade_smart_bundle.sql`, `upgrade_ai_personalization.sql`, `upgrade_customer_profile_image.sql`, and `upgrade_customer_order_note.sql`. Existing stock is preserved. The migrations add online outlets where needed, initial inventory for products without outlet stock, loyalty points, phone verification, notifications, drink preferences on order items, opt-in AI personalization, customer profile photos, and customer order notes. Leave physical coordinates blank for online-only outlets.
7. Run `composer install` from the project directory to install the Google token-verification and Web Push dependencies required by the API.

## Configure Google sign-in

1. In Google Cloud Console, configure the OAuth consent screen and create an OAuth client ID with application type **Web application**.
2. Add the website origin under **Authorized JavaScript origins** (for local XAMPP, `http://localhost`; add your production `https://` origin when hosting). The popup-based sign-in does not require an authorized redirect URI.
3. Add the client ID to Apache's environment and restart Apache:

   ```apache
   SetEnv KK_GOOGLE_CLIENT_ID "your-google-oauth-client-id"
   ```

The client ID is public and is used by Google's sign-in button. ID tokens are verified on the server with Google's PHP authentication library before a customer session is created. Google accounts use the verified email to sign in to a matching customer account or create one; Google does not provide a phone number, so customers enter it at checkout. Admin sign-in remains separate.

The verified Google profile photo is used for the customer's account and chat avatars. Only HTTPS profile images hosted on `googleusercontent.com` are accepted; accounts without a photo use an initials/icon fallback.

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

The AI barista uses Cloudflare Workers AI's OpenAI-compatible Chat Completions endpoint. The default model is `@cf/aisingapore/gemma-sea-lion-v4-27b-it`, designed for Southeast Asian languages. Check the [Cloudflare model page](https://developers.cloudflare.com/workers-ai/models/gemma-sea-lion-v4-27b-it/) for current limits and pricing. Create a Workers AI API token and copy your Account ID from the Cloudflare dashboard. If creating a custom token, grant it Workers AI Read and Edit permissions. Set both in Apache's environment, such as `C:\xampp\apache\conf\extra\httpd-xampp.conf`, then restart Apache:

```apache
SetEnv KK_AI_ACCOUNT_ID "your-cloudflare-account-id"
SetEnv KK_AI_API_KEY "your-cloudflare-workers-ai-token"
SetEnv KK_AI_MODEL "@cf/aisingapore/gemma-sea-lion-v4-27b-it"
```

Keep the token on the server. Never add it to JavaScript, HTML, source control, or chat. Cloudflare's default endpoint is assembled from the Account ID. Other OpenAI-compatible providers can be selected by setting both `KK_AI_API_URL` and `KK_AI_MODEL`. The AI receives recent conversation turns and the selected outlet's in-stock catalog.

Purchase-based personalization is off by default. A signed-in customer can explicitly enable it in the AI panel; then the server summarizes up to 10 recent completed orders (popular products and quantities, without the customer's name, email, phone, address, or order numbers) and sends that summary with AI requests. No inferred profile is saved, and the customer can turn personalization off at any time. Up to 12 recent conversations (up to 40 messages each) can be resumed from the AI history panel. This history is stored only in the current browser, separated between guest and customer accounts, and can be deleted there; it is not synchronized between devices or uploaded as a conversation archive. Up to eight earlier messages from the selected chat, plus the current message, may be sent to Cloudflare as context with each AI request. Customer messages are sent to Cloudflare for AI replies whether personalization is on or off. Avoid sending sensitive information.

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
- The AI barista is a live conversational model when configured. It always answers in English, even when a customer writes in another language, and limits product recommendations to the selected outlet's available catalog.
- AI chat includes resumable, deletable browser-local conversation history, optional order-based personalization, quick prompts, text-to-speech, and menu recommendations that can be added to the cart.
- Newsletter subscriptions are stored in the database.

## Production checklist

Before public launch, configure a non-root database account, HTTPS, backups, privacy and data-retention policies, spam/rate limiting, admin account management, and payment-provider testing. The API uses prepared statements, server-side validation, CSRF protection, and hashed phone numbers for order tracking.

Product catalog source: [kopikenangan.menu-kopi.id](https://kopikenangan.menu-kopi.id/). The source does not provide ratings, so ratings are not fabricated.

Official references: [Midtrans Snap](https://docs.midtrans.com/docs/snap-snap-integration-guide), [Midtrans HTTP notifications](https://docs.midtrans.com/docs/https-notification-webhooks), and [Midtrans transaction status](https://docs.midtrans.com/reference/get-transaction-status).
