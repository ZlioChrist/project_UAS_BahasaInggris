USE kenangan_kopi;

ALTER TABLE customers
  ADD COLUMN IF NOT EXISTS profile_image_url VARCHAR(500) NULL AFTER email;
