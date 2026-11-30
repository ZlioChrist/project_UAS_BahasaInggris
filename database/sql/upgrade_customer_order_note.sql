USE kenangan_kopi;

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS customer_note VARCHAR(500) NULL AFTER delivery_address;
