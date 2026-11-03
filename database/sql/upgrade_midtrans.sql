USE kenangan_kopi;

ALTER TABLE products
  ADD COLUMN IF NOT EXISTS stock INT UNSIGNED NOT NULL DEFAULT 100;

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS customer_phone VARCHAR(20) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS payment_token VARCHAR(100) NULL,
  ADD COLUMN IF NOT EXISTS payment_url VARCHAR(500) NULL;

ALTER TABLE orders
  MODIFY COLUMN payment_method ENUM('gopay', 'ovo', 'dana', 'shopeepay', 'qris', 'va_bca', 'va_bni', 'midtrans_snap', 'cod') NOT NULL;
